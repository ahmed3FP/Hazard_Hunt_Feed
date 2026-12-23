// التخزين: محلي على الجهاز (IndexedDB) + سحابي (Firestore REST) عند تعبئة config.js
(function () {
  const cfg = window.HH_CONFIG || {};
  const cloud = !!(cfg.apiKey && cfg.projectId);

  /* ---------- الجهاز ---------- */
  let dbp;
  function db() {
    return dbp || (dbp = new Promise((ok, no) => {
      const r = indexedDB.open('hazard-hunt', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('reports', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => { dbp = null; no(r.error); };
    }));
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((ok, no) => {
      const t = d.transaction('reports', mode), q = fn(t.objectStore('reports'));
      t.oncomplete = () => ok(q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  }
  const local = {
    all: () => tx('readonly', s => s.getAll()),
    get: id => tx('readonly', s => s.get(id)),
    put: r => tx('readwrite', s => s.put(r)),
    del: id => tx('readwrite', s => s.delete(id))
  };

  /* ---------- دخول المالك ---------- */
  const KEY = 'hh-owner';
  let session = null;
  try { session = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  function keep(s) {
    session = s;
    try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch (e) {}
  }
  class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  async function call(url, opt) {
    const r = await fetch(url, opt);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new HttpError(r.status, (j.error && j.error.message) || String(r.status));
    return j;
  }
  const ID = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  const post = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  async function signIn(email, password) {
    const j = await call(ID + 'signInWithPassword?key=' + cfg.apiKey, post({ email, password, returnSecureToken: true }));
    keep({ email: j.email, id: j.idToken, refresh: j.refreshToken, exp: Date.now() + (j.expiresIn - 120) * 1000 });
  }
  const resetPassword = email => call(ID + 'sendOobCode?key=' + cfg.apiKey, post({ requestType: 'PASSWORD_RESET', email }));
  async function token() {
    if (!session) return null;
    if (Date.now() > session.exp) {
      try {
        const j = await call('https://securetoken.googleapis.com/v1/token?key=' + cfg.apiKey,
          { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: session.refresh }) });
        keep({ ...session, id: j.id_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 120) * 1000 });
      } catch (e) {
        if (e instanceof HttpError) keep(null); // انتهت الجلسة
        throw e;
      }
    }
    return session.id;
  }

  /* ---------- Firestore ---------- */
  const BASE = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/reports`;
  async function fs(method, path, fields) {
    const headers = {}, t = await token();
    if (t) headers.Authorization = 'Bearer ' + t;
    const opt = { method, headers, cache: 'no-store' };
    if (fields) {
      headers['Content-Type'] = 'application/json';
      const f = {};
      for (const k in fields) f[k] = { stringValue: fields[k] };
      opt.body = JSON.stringify({ fields: f });
    }
    return call(BASE + path, opt);
  }
  const pkey = (f, side) => f.id + '_' + side;
  function decode(doc) {
    const f = doc.fields, r = JSON.parse(f.data.stringValue);
    r.id = doc.name.split('/').pop();
    r.status = f.status.stringValue;
    r.created = f.created.stringValue;
    r.updated = f.updated.stringValue;
    r.state = 'sent';
    return r;
  }
  function encode(r) {
    const { id, status, created, updated, state, gone, error, ...body } = r;
    body.findings = r.findings.map(f => {
      const o = { ...f };
      for (const s of ['before', 'after']) o[s] = f[s] ? { w: f[s].w, h: f[s].h } : null;
      return o;
    });
    return { data: JSON.stringify(body), status, created, updated };
  }
  const remote = {
    async get(id) {
      try { return decode(await fs('GET', '/' + id)); }
      catch (e) { if (e.status === 404) return null; throw e; }
    },
    async list() {
      const out = []; let page = '';
      do {
        const j = await fs('GET', '?pageSize=100' + (page ? '&pageToken=' + encodeURIComponent(page) : ''));
        (j.documents || []).forEach(d => { try { out.push(decode(d)); } catch (e) { console.warn('bad report', d.name); } });
        page = j.nextPageToken;
      } while (page);
      return out;
    },
    // ينزّل الصور الناقصة داخل البلاغ
    async photos(r) {
      const jobs = [];
      for (const f of r.findings) for (const s of ['before', 'after']) {
        if (f[s] && !f[s].data) jobs.push(fs('GET', `/${r.id}/photos/${pkey(f, s)}`).then(d => {
          const v = d.fields.data.stringValue;
          if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)) throw new Error('bad photo');
          f[s].data = v; f[s].up = true;
        }));
      }
      await Promise.all(jobs);
      return r;
    },
    async save(r) {
      // الصور أولاً ثم البلاغ، حتى لا يظهر بلاغ بصور ناقصة
      for (const f of r.findings) for (const s of ['before', 'after']) {
        const p = f[s];
        if (p && p.data && !p.up) { await fs('PATCH', `/${r.id}/photos/${pkey(f, s)}`, { data: p.data }); p.up = true; }
      }
      await fs('PATCH', '/' + r.id, encode(r));
      const used = new Set(r.findings.flatMap(f => ['before', 'after'].filter(s => f[s]).map(s => pkey(f, s))));
      for (const k of r.gone || []) if (!used.has(k)) await fs('DELETE', `/${r.id}/photos/${k}`).catch(() => {});
      r.gone = [];
    },
    async del(r) {
      for (const f of r.findings) for (const s of ['before', 'after']) if (f[s]) await fs('DELETE', `/${r.id}/photos/${pkey(f, s)}`);
      await fs('DELETE', '/' + r.id);
    }
  };

  /* ---------- إرسال المعلّق ---------- */
  let busy = null;
  function sync() {
    if (!cloud) return Promise.resolve();
    return busy || (busy = (async () => {
      for (const r of await local.all()) {
        if (r.state !== 'pending') continue;
        const stamp = r.updated;
        try {
          await remote.save(r);
          r.state = 'sent'; delete r.error;
        } catch (e) {
          if (!(e instanceof HttpError)) break;       // لا يوجد اتصال: يبقى معلقاً
          r.error = e.status + ' ' + e.message;
        }
        const now = await local.get(r.id);
        if (now && now.updated === stamp && now.state === 'pending') await local.put(r);
      }
    })().finally(() => { busy = null; }));
  }

  window.Store = { cloud, local, remote, sync, signIn, resetPassword, signOut: () => keep(null), owner: () => session && session.email, pkey };
})();
