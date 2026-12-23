(function () {
  const S = window.Store, $ = s => document.querySelector(s), view = $('#view');
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let L = get('hh-lang') === 'en' ? 1 : 0;

  /* ---------- النصوص ---------- */
  const T = {
    hunts: ['الجولات', 'Hunts'], guide: ['الدليل', 'Guide'], owner: ['المالك', 'Owner'],
    start: ['ابدأ جولة جديدة', 'Start a new hunt'],
    lead: ['صوّر الخطر، سجّل الإجراء، ثم صوّر الوضع الآمن من الزاوية نفسها.', 'Photograph the hazard, record the action, then photograph the safe situation from the same angle.'],
    mine: ['جولاتي على هذا الجهاز', 'My hunts on this device'],
    none: ['لا توجد جولات بعد. ستظهر هنا كل جولة تبدأها لتكملها أو تضيف صورة «بعد» لاحقاً.', 'No hunts yet. Each one you start appears here, so you can finish it or add the “after” photo later.'],
    details: ['بيانات التفتيش', 'Inspection details'], findings: ['المخاطر والإجراءات التصحيحية', 'Hazard findings & corrective actions'],
    location: ['الموقع / الوحدة', 'Location / Unit'], date: ['التاريخ', 'Date'], duration: ['المدة', 'Duration'], time: ['الوقت', 'Time'],
    shift: ['الوردية (اختياري)', 'Shift (optional)'], area: ['المنطقة / النشاط', 'Area / Activity'], team: ['فريق الجولة', 'Hazard hunt team'],
    m1: ['1. قائد الجولة – الاسم والوظيفة', '1. Hunt leader – name and title'], m2: ['2. عضو (اختياري)', '2. Member (optional)'], m3: ['3. عضو (اختياري)', '3. Member (optional)'],
    pLoc: ['مثال: المطحنة الرئيسية – وحدة التعبئة', 'e.g. Main Mill – Packing Unit'], pDur: ['مثال: 45 دقيقة', 'e.g. 45 minutes'], pArea: ['مثال: الخط 3، تعبئة ورصّ المنصات', 'e.g. Line 3 bagging and palletising'],
    finding: ['الملاحظة', 'Finding'], remove: ['حذف', 'Remove'], add: ['إضافة ملاحظة أخرى', 'Add another finding'],
    desc: ['وصف الخطر', 'Description of hazard'], pDesc: ['ماذا رأيت وأين بالضبط؟', 'What did you see, and exactly where?'],
    cons: ['عواقب الخطر', 'Consequence of hazard'], pCons: ['ماذا يمكن أن يحدث ولمن؟', 'What could happen, and to whom?'],
    risk: ['درجة الخطورة', 'Risk rating'], High: ['عالية', 'High'], Medium: ['متوسطة', 'Medium'], Low: ['منخفضة', 'Low'],
    rHigh: ['أوقف النشاط الآن وأمّن المكان فوراً، وأبلغ مسؤول المنطقة وفريق السلامة. الإصلاح الدائم خلال 24–48 ساعة.', 'Stop the activity now, make it safe immediately, and inform the area owner and HSE. Permanent fix within 24–48 hours.'],
    rMedium: ['سيطرة مؤقتة في اليوم نفسه، وإصلاح دائم خلال 7 أيام.', 'Temporary control the same day; permanent fix within 7 days.'],
    rLow: ['الإصلاح خلال 30 يوماً أو في الصيانة المخططة القادمة.', 'Fix within 30 days or at the next planned maintenance.'],
    before: ['قبل – الوضع الخطر', 'Before – hazardous'], after: ['بعد – الوضع الآمن', 'After – safe'],
    camera: ['الكاميرا', 'Camera'], gallery: ['الاستوديو', 'Gallery'], delPhoto: ['حذف الصورة', 'Remove photo'], zoom: ['تكبير الصورة', 'Enlarge photo'], noPhoto: ['لا توجد صورة', 'No photo'],
    action: ['الإجراء التصحيحي', 'Corrective action'], pAction: ['ما الذي تم أو سيتم لإزالة الخطر؟', 'What was done, or will be done, to remove it?'], spot: ['تم الإصلاح في الحال', 'Done on the spot'],
    party: ['الجهة المسؤولة', 'Action party'], due: ['تاريخ الإنجاز', 'Due date'],
    save: ['حفظ وإرسال', 'Save and submit'], saveL: ['حفظ', 'Save'], autosave: ['تُحفظ المسودة تلقائياً على هذا الجهاز.', 'Your draft is saved automatically on this device.'],
    need: ['هذا الحقل مطلوب. اكتب N/A إن كان لا ينطبق.', 'Required. Write N/A if it does not apply.'], needRisk: ['اختر درجة الخطورة.', 'Choose a risk rating.'], needDate: ['اختر التاريخ.', 'Choose a date.'], needTime: ['اختر الوقت.', 'Choose a time.'],
    fix: ['أكمل الحقول المحددة بالأحمر', 'Complete the fields marked in red'],
    noBefore: ['توجد ملاحظة بدون صورة «قبل». هل تريد الحفظ بدونها؟', 'A finding has no “before” photo. Save without it?'], saveAny: ['احفظ بدونها', 'Save without it'], back: ['رجوع', 'Go back'],
    sent: ['تم الإرسال', 'Submitted'], saved: ['تم الحفظ على هذا الجهاز', 'Saved on this device'], queued: ['لا يوجد اتصال. سيُرسل تلقائياً عند فتح الموقع مع توفر الإنترنت.', 'No connection. It will be sent when the site is open and online.'],
    sDraft: ['مسودة', 'Draft'], sDirty: ['تعديل لم يُرسل', 'Unsent changes'], sPending: ['بانتظار الاتصال', 'Waiting to send'], sSent: ['مُرسل', 'Submitted'], sSaved: ['محفوظ', 'Saved'], sError: ['تعذّر الإرسال', 'Not sent'], closed: ['مغلق', 'Closed'], open: ['مفتوح', 'Open'],
    eClosed: ['رفض الخادم الحفظ. قد يكون المالك أغلق البلاغ، أو أن قواعد قاعدة البيانات غير مضبوطة.', 'The server refused this. The owner may have closed the report, or the database rules are not set up.'], eOther: ['خطأ من الخادم: ', 'Server error: '], retry: ['إعادة الإرسال', 'Send again'],
    edit: ['فتح', 'Open'], link: ['رابط لإضافة صورة «بعد»', 'Link to add “after” photo'], copied: ['تم نسخ الرابط', 'Link copied'],
    delLocal: ['حذف هذه الجولة من الجهاز؟ لا يمكن التراجع.', 'Delete this hunt from the device? This cannot be undone.'], delLocalSent: ['إزالة الجولة من هذا الجهاز؟ تبقى النسخة المُرسلة لدى المالك.', 'Remove this hunt from this device? The submitted copy stays with the owner.'], delCloud: ['حذف البلاغ وصوره نهائياً؟ لا يمكن التراجع.', 'Permanently delete this report and its photos? This cannot be undone.'],
    delFinding: ['حذف هذه الملاحظة وصورها؟', 'Remove this finding and its photos?'], cancel: ['إلغاء', 'Cancel'], close: ['إغلاق', 'Close'],
    badImg: ['تعذّر فتح هذه الصورة. جرّب صورة JPG أو PNG.', 'This image could not be opened. Try a JPG or PNG.'], noStore: ['تعذّر الحفظ على هذا الجهاز. تأكد من توفر مساحة ومن عدم استخدام التصفح الخاص.', 'Could not save on this device. Check free space and that private browsing is off.'],
    loading: ['جارٍ التحميل…', 'Loading…'], offline: ['تعذّر الاتصال بالخادم. تحقق من الإنترنت ثم أعد المحاولة.', 'Could not reach the server. Check your connection and try again.'], again: ['إعادة المحاولة', 'Try again'], missing: ['هذا البلاغ غير موجود أو تم حذفه.', 'This report does not exist or was deleted.'],
    isClosed: ['أغلق المالك هذا البلاغ، فلا يمكن تعديله.', 'The owner closed this report, so it cannot be changed.'],
    ownerT: ['تقارير الجولات', 'Hunt reports'], localMode: ['وضع التجربة: الجولات محفوظة على هذا الجهاز فقط ولا تصل من الأجهزة الأخرى. لاستقبالها من كل الهواتف وحماية هذه الصفحة بكلمة مرور، أكمل خطوات ربط قاعدة البيانات في README.', 'Trial mode: hunts are stored on this device only and other devices cannot send theirs. To receive them from every phone and protect this page with a password, follow the database steps in the README.'],
    signT: ['دخول المالك', 'Owner sign-in'], email: ['البريد الإلكتروني', 'Email'], pass: ['كلمة المرور', 'Password'], signIn: ['دخول', 'Sign in'], signOut: ['خروج', 'Sign out'], forgot: ['نسيت كلمة المرور', 'Forgot password'], resetSent: ['إن كان الحساب موجوداً فستصلك رسالة لإعادة التعيين.', 'If the account exists, a reset email is on its way.'], typeEmail: ['اكتب البريد الإلكتروني أولاً.', 'Enter your email first.'], badSign: ['البريد أو كلمة المرور غير صحيحة.', 'Wrong email or password.'], notOwner: ['هذا الحساب ليس حساب المالك المحدد في قواعد Firestore.', 'This account is not the owner set in the Firestore rules.'],
    word: ['تنزيل Word', 'Download Word'], making: ['جارٍ تجهيز التقرير…', 'Preparing the report…'], ready: ['التقرير جاهز', 'Report ready'], share: ['مشاركة', 'Share'], failed: ['تعذّر تجهيز التقرير. أعد المحاولة.', 'The report could not be prepared. Try again.'],
    search: ['ابحث بالموقع أو المنطقة أو الاسم', 'Search location, area or name'], allS: ['الكل', 'All'], late: ['متأخر', 'Overdue'], noRep: ['لا توجد تقارير بعد.', 'No reports yet.'], noHit: ['لا توجد نتائج مطابقة.', 'No matching reports.'],
    doClose: ['إغلاق البلاغ', 'Close report'], reopen: ['إعادة فتح', 'Reopen'], openAfter: ['بدون صورة «بعد»: ', 'Missing “after” photo: '], askClose: ['إغلاق البلاغ يعني أنك تحققت من الإصلاح في الموقع، ولن يستطيع أحد تعديله.', 'Closing means the fix was verified on site. Nobody can edit it afterwards.'], nFind: ['عدد الملاحظات: ', 'Findings: '], untitled: ['جولة بدون موقع', 'Hunt with no location']
  };
  const t = k => T[k][L];

  /* ---------- أدوات ---------- */
  function h(tag, at, ...ch) {
    const e = document.createElement(tag);
    for (const k in at || {}) {
      const v = at[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v;
      else e.setAttribute(k === 'cls' ? 'class' : k, v);
    }
    e.append(...ch.flat().filter(c => c != null && c !== false));
    return e;
  }
  const ICON = {
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9zM9 11h6M9 15h6"/>',
    book: '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'
  };
  const icon = n => { const s = h('span', { 'aria-hidden': 'true', style: 'display:contents' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`; return s; };
  const btn = (label, onclick, cls = '', ic) => h('button', { type: 'button', cls: 'btn ' + cls, onclick }, ic && icon(ic), label);
  let tt, at = 0;
  function toast(msg, ...extra) {
    const b = $('#toast'); b.replaceChildren(msg, ...extra); b.classList.add('on'); at = Date.now();
    clearTimeout(tt); tt = setTimeout(() => b.classList.remove('on'), extra.length ? 12000 : 3000);
  }
  function dialog(cls, ...body) {
    const d = $('#dlg'); d.className = cls; d.replaceChildren(...body); d.showModal();
    return new Promise(ok => { d.onclose = () => ok(d.returnValue === 'yes'); d.returnValue = ''; });
  }
  const shut = v => () => $('#dlg').close(v);
  const ask = (msg, yes, bad) => dialog('', h('p', {}, msg), h('div', { cls: 'r' }, btn(yes, shut('yes'), bad ? 'bad' : 'main'), btn(t('cancel'), shut(''))));
  const uid = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => (b % 36).toString(36)).join('');
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const newFinding = () => ({ id: uid().slice(0, 10), desc: '', cons: '', risk: '', before: null, after: null, action: '', spot: false, party: '', due: '' });
  function newReport(id) {
    const n = new Date();
    return { id, status: 'open', state: 'draft', created: n.toISOString(), updated: n.toISOString(), location: '', date: iso(n), time: pad(n.getHours()) + ':' + pad(n.getMinutes()), shift: '', duration: '', area: '', team: ['', '', ''], findings: [newFinding()], gone: [] };
  }

  /* ---------- الصور: تصغير وضغط على الجهاز ---------- */
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      let side = 1280, q = .76, data, c;
      for (let i = 0; i < 6; i++) {
        const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
        c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        data = c.toDataURL('image/jpeg', q);
        if (data.length < 420000) break;
        side *= .86; q -= .05;
      }
      return { data, w: c.width, h: c.height, up: false };
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- النموذج ---------- */
  let cur = null, timer = null;   // البلاغ المفتوح حالياً
  function touch() {
    if (!cur) return;
    cur.updated = new Date().toISOString();
    if (cur.state !== 'draft') cur.state = 'dirty';
    delete cur.error;
    clearTimeout(timer); timer = setTimeout(flush, 350);
  }
  async function flush() {
    if (!timer) return;
    clearTimeout(timer); timer = null;
    try { await S.local.put(cur); } catch (e) { console.error(e); toast(t('noStore')); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  addEventListener('pagehide', flush);

  let fid = 0;
  function field(obj, key, label, opt = {}) {
    const id = 'f' + (++fid);
    const el = h(opt.area ? 'textarea' : 'input', { id, type: opt.area ? null : opt.type || 'text', placeholder: opt.ph || ' ', dir: opt.type ? null : 'auto', maxlength: opt.type ? null : '1000', rows: opt.area ? '3' : null, autocomplete: 'off' });
    el.value = obj[key] || '';
    el.disabled = !!opt.ro;
    el.addEventListener('input', () => { obj[key] = el.value; box.classList.remove('bad-f'); const x = box.querySelector('.err'); if (x) x.remove(); touch(); if (opt.on) opt.on(); });
    const box = h('div', { cls: 'f' }, h('label', { for: id }, label), el);
    if (opt.need) { box.dataset.need = opt.type === 'date' ? 'needDate' : opt.type === 'time' ? 'needTime' : 'need'; box.ok = () => !!el.value.trim(); }
    box.input = el;
    return box;
  }

  function shot(f, side, ro) {
    const box = h('div', { cls: 'shot' });
    const draw = () => {
      const p = f[side];
      const pick = async e => {
        const file = e.target.files[0]; e.target.value = '';
        if (!file) return;
        try { f[side] = await shrink(file); touch(); draw(); }
        catch (err) { console.error(err); toast(t('badImg')); }
      };
      const inp = cam => h('input', { type: 'file', accept: 'image/*', capture: cam ? 'environment' : null, hidden: true, onchange: pick, 'data-side': side });
      const c = inp(true), g = inp(false);
      const go = i => () => { flush(); i.click(); };
      box.replaceChildren(
        h('div', { cls: 'cap' }, t(side)),
        p && p.data
          ? h('button', { type: 'button', cls: 'pic', 'aria-label': t('zoom'), onclick: () => dialog('big', h('img', { src: p.data, alt: t(side) }), btn(t('close'), shut(''), 'wide')) }, h('img', { src: p.data, alt: t(side) }))
          : h('div', { cls: 'pic' }, ro ? h('span', { cls: 'dim' }, t('noPhoto')) : icon('image')),
        ro ? '' : h('div', { cls: 'acts' }, c, g,
          btn(t('camera'), go(c), p ? '' : 'main', 'camera'), btn(t('gallery'), go(g), '', 'image'),
          p && btn(t('delPhoto'), () => { if (p.up) (cur.gone = cur.gone || []).push(S.pkey(f, side)); f[side] = null; touch(); draw(); }, 'bad')));
    };
    draw();
    return box;
  }

  function riskField(f, ro, due) {
    const name = 'r' + (++fid), note = h('p', { cls: 'note', role: 'status', hidden: true });
    const show = () => { note.hidden = !f.risk; note.className = 'note ' + f.risk; note.textContent = f.risk ? t('r' + f.risk) : ''; };
    const box = h('div', { cls: 'f', role: 'radiogroup', 'aria-labelledby': name }, h('div', { cls: 'lab', id: name }, t('risk')),
      h('div', { cls: 'seg' }, ['High', 'Medium', 'Low'].map(v => h('label', { cls: v }, h('input', {
        type: 'radio', name, value: v, checked: f.risk === v, disabled: ro,
        onchange: () => {
          f.risk = v; box.classList.remove('bad-f'); const x = box.querySelector('.err'); if (x) x.remove();
          if (!f.due || f.autoDue) { f.due = plus({ High: 2, Medium: 7, Low: 30 }[v]); f.autoDue = true; due.input.value = f.due; due.input.dispatchEvent(new Event('fill')); }
          show(); touch();
        }
      }), t(v)))), note);
    box.dataset.need = 'needRisk'; box.ok = () => !!f.risk;
    show();
    return box;
  }

  function findingCard(f, i, r, ro, redraw) {
    const due = field(f, 'due', t('due'), { type: 'date', need: 1, ro, on: () => { f.autoDue = false; } });
    due.input.addEventListener('fill', () => { due.classList.remove('bad-f'); const x = due.querySelector('.err'); if (x) x.remove(); });
    return h('section', { cls: 'finding' },
      h('header', {}, h('b', {}, `${t('finding')} ${i + 1}`), !ro && r.findings.length > 1 && btn(t('remove'), async () => {
        if (!await ask(t('delFinding'), t('remove'), true)) return;
        for (const s of ['before', 'after']) if (f[s] && f[s].up) (r.gone = r.gone || []).push(S.pkey(f, s));
        r.findings.splice(r.findings.indexOf(f), 1); touch(); redraw();
      }, 'sm bad')),
      h('div', {},
        field(f, 'desc', t('desc'), { area: 1, need: 1, ph: t('pDesc'), ro }),
        field(f, 'cons', t('cons'), { area: 1, need: 1, ph: t('pCons'), ro }),
        riskField(f, ro, due),
        h('div', { cls: 'photos' }, shot(f, 'before', ro), shot(f, 'after', ro)),
        field(f, 'action', t('action'), { area: 1, need: 1, ph: t('pAction'), ro }),
        h('label', { cls: 'check', style: 'margin:-8px 0 8px' }, h('input', { type: 'checkbox', checked: f.spot, disabled: ro, onchange: e => { f.spot = e.target.checked; touch(); } }), t('spot')),
        h('div', { cls: 'two' }, field(f, 'party', t('party'), { need: 1, ro }), due)));
  }

  function form(r) {
    cur = r;
    const ro = r.status === 'closed';
    const wrap = h('div', {});
    const redraw = () => wrap.replaceChildren(...r.findings.map((f, i) => findingCard(f, i, r, ro, redraw)));
    redraw();
    const team = i => { const o = { v: r.team[i] }; const b = field(o, 'v', t('m' + (i + 1)), { need: i === 0, ro }); b.input.addEventListener('input', () => { r.team[i] = b.input.value; }); return b; };
    const go = btn(t(S.cloud ? 'save' : 'saveL'), async () => {
      const bad = [...view.querySelectorAll('[data-need]')].filter(b => {
        const old = b.querySelector('.err'); if (old) old.remove();
        const no = !b.ok(); b.classList.toggle('bad-f', no);
        if (no) b.append(h('div', { cls: 'err' }, t(b.dataset.need)));
        return no;
      });
      if (bad.length) { bad[0].scrollIntoView({ block: 'center' }); const x = bad[0].querySelector('input,textarea'); if (x) x.focus({ preventScroll: true }); return toast(t('fix')); }
      if (r.findings.some(f => !f.before) && !await ask(t('noBefore'), t('saveAny'))) return;
      go.disabled = true;
      clearTimeout(timer); timer = null;
      r.updated = new Date().toISOString(); r.state = S.cloud ? 'pending' : 'sent'; delete r.error;
      try { await S.local.put(r); } catch (e) { console.error(e); go.disabled = false; r.state = 'dirty'; return toast(t('noStore')); }
      if (S.cloud) { await S.sync(); await S.sync(); }
      const now = await S.local.get(r.id);
      toast(!S.cloud ? t('saved') : now.state === 'sent' ? t('sent') : now.error ? errText(now.error) : t('queued'));
      cur = null; location.hash = back;
    }, 'main wide');
    view.replaceChildren(
      ro ? h('div', { cls: 'info' }, t('isClosed')) : '',
      h('h2', { style: 'margin-top:0' }, t('details')),
      field(r, 'location', t('location'), { need: 1, ph: t('pLoc'), ro }),
      h('div', { cls: 'two' }, field(r, 'date', t('date'), { type: 'date', need: 1, ro }), field(r, 'time', t('time'), { type: 'time', need: 1, ro }),
        field(r, 'duration', t('duration'), { need: 1, ph: t('pDur'), ro }), field(r, 'shift', t('shift'), { ro })),
      field(r, 'area', t('area'), { need: 1, ph: t('pArea'), ro }),
      h('h2', {}, t('team')), team(0), team(1), team(2),
      h('h2', {}, t('findings')), wrap,
      ro ? '' : h('div', {}, btn(t('add'), () => { r.findings.push(newFinding()); touch(); redraw(); wrap.lastChild.scrollIntoView({ block: 'start' }); }, 'wide', 'plus'),
        h('div', { style: 'height:22px' }), go, h('p', { cls: 'dim', style: 'text-align:center;margin-top:8px' }, t('autosave'))));
  }
  const errText = e => /^403/.test(e) ? t('eClosed') : t('eOther') + e;

  let back = '#';
  async function openReport(id, linked) {
    view.replaceChildren(h('p', { cls: 'dim' }, t('loading')));
    let r = await S.local.get(id).catch(() => null);
    if (S.cloud && (!r ? linked : r.state === 'sent')) {
      try {
        const x = await S.remote.get(id);
        if (x) {
          // إعادة استخدام الصور الموجودة على الجهاز إن لم تتغير
          if (r && r.updated === x.updated) for (const f of x.findings) { const o = r.findings.find(a => a.id === f.id); if (o) for (const s of ['before', 'after']) if (f[s] && o[s] && o[s].data) f[s] = o[s]; }
          await S.remote.photos(x); r = x;
        } else if (!r) return note(t('missing'));
      } catch (e) {
        console.error(e);
        if (!r) return note(t('offline'), route);
      }
    }
    if (!r && linked) return note(t('missing'));
    if (location.hash !== shown) return;
    form(r || newReport(id));
  }
  const note = (msg, again) => view.replaceChildren(h('div', { cls: 'empty' }, h('p', {}, msg), again && btn(t('again'), again)));

  /* ---------- القوائم ---------- */
  const title = r => r.location.trim() || t('untitled');
  const sub = r => [Report.dmy(r.date), r.area].filter(Boolean).join(' · ');
  const byDate = (a, b) => (b.date + b.time).localeCompare(a.date + a.time);
  async function shareLink(r) {
    const url = location.href.split('#')[0] + '#r/' + r.id;
    try {
      if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: title(r), url });
      else { await navigator.clipboard.writeText(url); toast(t('copied')); }
    } catch (e) { if (e.name !== 'AbortError') dialog('', h('p', { dir: 'ltr', style: 'overflow-wrap:anywhere' }, url), btn(t('close'), shut(''), 'wide')); }
  }

  async function home() {
    const list = (await S.local.all().catch(() => [])).sort(byDate);
    if (location.hash !== shown) return;
    const tag = r => r.error ? ['sError', 'no'] : r.status === 'closed' ? ['closed', ''] : { draft: ['sDraft', ''], dirty: ['sDirty', 'wait'], pending: ['sPending', 'wait'], sent: [S.cloud ? 'sSent' : 'sSaved', 'ok'] }[r.state];
    view.replaceChildren(
      h('p', {}, t('lead')),
      btn(t('start'), () => { location.hash = 'new'; }, 'main wide', 'plus'),
      h('h2', {}, t('mine')),
      list.length ? h('ul', { cls: 'list' }, list.map(r => { const [k, c] = tag(r); return h('li', { cls: 'item' },
        h('div', { cls: 'row' }, h('div', {}, h('div', { cls: 't' }, title(r)), h('div', { cls: 'dim' }, sub(r))), h('span', { cls: 'tag ' + c }, t(k))),
        r.error && h('div', { cls: 'err' }, errText(r.error)),
        h('div', { cls: 'r' },
          btn(t('edit'), () => { location.hash = 'edit/' + r.id; }, 'sm'),
          r.error && btn(t('retry'), async () => { await S.sync(); if (location.hash === shown) home(); }, 'sm'),
          S.cloud && r.state === 'sent' && r.status === 'open' && btn(t('link'), () => shareLink(r), 'sm'),
          btn(t('remove'), async () => { if (await ask(t(S.cloud && r.state === 'sent' ? 'delLocalSent' : 'delLocal'), t('remove'), true)) { await S.local.del(r.id); home(); } }, 'sm bad'))); }))
        : h('div', { cls: 'empty' }, t('none')));
  }

  async function download(r, b) {
    b.disabled = true; toast(t('making'));
    try {
      const x = JSON.parse(JSON.stringify(r));
      if (S.cloud) await S.remote.photos(x);
      const file = await Report.build(x), url = URL.createObjectURL(file);
      const a = h('a', { href: url, download: file.name }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      const can = matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] });
      toast(t('ready'), ...(can ? [' ', btn(t('share'), () => navigator.share({ files: [file] }).catch(() => {}), 'sm')] : []));
    } catch (e) { console.error(e); toast(t(e instanceof TypeError ? 'offline' : 'failed')); }
    b.disabled = false;
  }

  function signIn(msg) {
    const o = {}, email = field(o, 'e', t('email'), { type: 'email' }), pass = field(o, 'p', t('pass'), { type: 'password' });
    email.input.autocomplete = 'username'; pass.input.autocomplete = 'current-password'; email.input.dir = pass.input.dir = 'ltr';
    const err = h('p', { cls: 'err', role: 'alert' }, msg || ''), b = h('button', { cls: 'btn main wide', type: 'submit' }, t('signIn'));
    const fail = e => { err.textContent = e.status === 400 ? t('badSign') : e.status ? t('eOther') + e.message : t('offline'); };
    view.replaceChildren(h('form', { onsubmit: async e => {
      e.preventDefault(); b.disabled = true; err.textContent = '';
      try { await S.signIn(email.input.value.trim(), pass.input.value); admin(); } catch (x) { console.error(x); fail(x); b.disabled = false; }
    } }, h('h1', {}, t('signT')), h('div', { style: 'height:12px' }), email, pass, err, b, h('div', { style: 'height:10px' }),
      btn(t('forgot'), async () => {
        const m = email.input.value.trim(); if (!m) { err.textContent = t('typeEmail'); return email.input.focus(); }
        try { await S.resetPassword(m); toast(t('resetSent')); } catch (x) { x.status === 400 ? toast(t('resetSent')) : fail(x); }
      }, 'wide sm')));
  }

  async function admin() {
    cur = null;
    if (S.cloud && !S.owner()) return signIn();
    view.replaceChildren(h('p', { cls: 'dim' }, t('loading')));
    let list;
    try { list = S.cloud ? await S.remote.list() : (await S.local.all()).filter(r => r.state !== 'draft'); }
    catch (e) {
      console.error(e);
      if (location.hash !== shown) return;
      if (e.status === 403) { S.signOut(); return signIn(t('notOwner')); }
      if (!S.owner()) return signIn();
      return note(e.status ? t('eOther') + e.message : t('offline'), admin);
    }
    if (location.hash !== shown) return;
    list.sort(byDate);
    const today = iso(new Date());
    const late = r => r.status === 'open' && r.findings.some(f => !f.after && f.due && f.due < today);
    const setStatus = async (r, status) => {
      if (status === 'closed' && !await ask((missing(r) ? t('openAfter') + missing(r) + '. ' : '') + t('askClose'), t('doClose'))) return;
      const x = { ...r, status };
      try { S.cloud ? await S.remote.save(x) : await S.local.put(x); r.status = status; draw(); }
      catch (e) { console.error(e); toast(e.status ? t('eOther') + e.message : t('offline')); }
    };
    const missing = r => r.findings.filter(f => !f.after).length;
    const box = h('div', {}), q = h('input', { type: 'search', placeholder: t('search'), 'aria-label': t('search'), oninput: () => draw() });
    const sel = h('select', { 'aria-label': t('allS'), onchange: () => draw() }, [['', 'allS'], ['open', 'open'], ['late', 'late'], ['closed', 'closed']].map(([v, k]) => h('option', { value: v }, t(k))));
    function draw() {
      const s = q.value.trim().toLowerCase();
      const hit = list.filter(r => (!sel.value || (sel.value === 'late' ? late(r) : r.status === sel.value)) && (!s || [r.location, r.area, ...r.team].join(' ').toLowerCase().includes(s)));
      box.replaceChildren(!hit.length ? h('div', { cls: 'empty' }, t(list.length ? 'noHit' : 'noRep')) : h('ul', { cls: 'list' }, hit.map(r => {
        const dl = btn(t('word'), () => download(r, dl), 'sm main', 'down');
        return h('li', { cls: 'item' },
          h('div', { cls: 'row' }, h('div', {}, h('div', { cls: 't' }, title(r)), h('div', { cls: 'dim' }, sub(r)), h('div', { cls: 'dim' }, r.team[0]),
            h('div', { cls: 'dim' }, t('nFind') + r.findings.length + (missing(r) ? ' · ' + t('openAfter') + missing(r) : ''))),
            h('span', { cls: 'tag ' + (late(r) ? 'no' : r.status === 'closed' ? 'ok' : 'wait') }, t(late(r) ? 'late' : r.status))),
          h('div', { cls: 'r' }, dl,
            btn(t('edit'), () => { location.hash = (S.cloud ? 'r/' : 'edit/') + r.id; }, 'sm'),
            S.cloud && r.status === 'open' && btn(t('link'), () => shareLink(r), 'sm'),
            btn(t(r.status === 'open' ? 'doClose' : 'reopen'), () => setStatus(r, r.status === 'open' ? 'closed' : 'open'), 'sm'),
            btn(t('remove'), async () => {
              if (!await ask(t(S.cloud ? 'delCloud' : 'delLocal'), t('remove'), true)) return;
              try { if (S.cloud) await S.remote.del(r); await S.local.del(r.id); list.splice(list.indexOf(r), 1); draw(); }
              catch (e) { console.error(e); toast(e.status ? t('eOther') + e.message : t('offline')); }
            }, 'sm bad')));
      })));
    }
    view.replaceChildren(
      h('div', { cls: 'row' }, h('h1', {}, t('ownerT')), S.cloud && btn(t('signOut'), () => { S.signOut(); admin(); }, 'sm')),
      S.cloud ? h('p', { cls: 'dim' }, S.owner()) : h('div', { cls: 'info', style: 'margin-top:10px' }, t('localMode')),
      h('div', { cls: 'bar' }, q, sel), box);
    draw();
  }

  /* ---------- الدليل (ملخص من دليل المستخدم) ---------- */
  const G = {
    steps: [['قبل الجولة: أكّد المنطقة والوقت والفريق مع مسؤول المنطقة، وارتدِ معدات الوقاية.', 'أثناء الجولة: امشِ ببطء، وانظر إلى الأعلى والأسفل والخلف، واسأل العاملين عمّا يقلقهم.', 'لكل خطر: صِفه، واذكر ما قد يحدث، والتقط صورة، وحدد درجة الخطورة.', 'إن كان هناك خطر مباشر على أحد، أوقف النشاط وأمّن المكان قبل المتابعة.', 'بعد الجولة: اتفق مع مسؤول المنطقة على الإجراء والمسؤول والتاريخ، وأرسل النموذج خلال 24 ساعة.', 'بعد الإصلاح: افتح الجولة نفسها وأضف صورة «بعد»، ثم يتحقق القائد أو فريق السلامة في الموقع ويُغلق البلاغ.'],
      ['Before: confirm area, time and team with the area owner, and wear the required PPE.', 'During: walk slowly, look up, down and behind, and ask workers what worries them.', 'For each hazard: describe it, state what could happen, take a photo and rate the risk.', 'If someone is in immediate danger, stop the activity and make it safe before moving on.', 'After: agree action, owner and due date with the area owner, and submit within 24 hours.', 'Once fixed: open the same hunt and add the “after” photo; the leader or HSE then verifies on site and closes it.']],
    photo: [['تأكد أولاً أن التصوير مسموح وأن الجهاز آمن في المنطقة، خصوصاً مناطق الغبار.', 'لا تعرّض نفسك للخطر من أجل صورة، ولا تدخل منطقة محمية أو متحركة.', 'التقط صورة «بعد» من المكان والزاوية نفسها.', 'تجنّب إظهار الوجوه قدر الإمكان.'],
      ['First check that photos are allowed and the device is safe to use there, especially in dust zones.', 'Never put yourself at risk for a photo or enter guarded or moving areas.', 'Take the “after” photo from the same spot and angle.', 'Avoid faces where possible.']],
    cats: [['الانزلاق والتعثر والسقوط', 'انسكابات، غبار دقيق على الأرض، كابلات ممدودة، درجات تالفة، عمل على ارتفاع بلا حماية', 'Slips, trips and falls', 'Spills, flour dust on floors, trailing cables, damaged steps, unprotected work at height'],
      ['الآلات والمعدات', 'حواجز مفقودة أو معطلة، سيور وأجزاء دوارة، عزل طاقة ضعيف، أدوات تالفة', 'Machinery and equipment', 'Missing or bypassed guards, conveyors, rotating parts, poor lock-out/tag-out, damaged tools'],
      ['الغبار القابل للاشتعال والحريق', 'تراكم الغبار على المحركات والحواف، مخارج أو طفايات محجوبة، عمل ساخن قرب الغبار', 'Combustible dust and fire', 'Dust on ledges and motors, blocked exits or extinguishers, hot work near dust'],
      ['الكهرباء', 'لوحات مفتوحة، كابلات تالفة، مقابس محمّلة فوق طاقتها، بلل قرب الكهرباء', 'Electrical', 'Open panels, damaged cables, overloaded sockets, wet areas near power'],
      ['المركبات ومناولة المواد', 'عدم فصل مسارات الرافعات والمشاة، رصّ سيئ، منصات أو أرفف تالفة', 'Vehicles and material handling', 'Forklift and pedestrian routes not separated, poor stacking, damaged pallets or racking'],
      ['المناولة اليدوية', 'رفع أكياس ثقيلة، وضعيات متعبة، مهام متكررة', 'Manual handling and ergonomics', 'Heavy bag lifting, awkward postures, repetitive tasks'],
      ['الأماكن المحصورة', 'دخول الصوامع بلا تصريح، تهوية ضعيفة', 'Confined spaces', 'Silo and bin entry without permit, poor ventilation'],
      ['الكيماويات والتبخير', 'عبوات بلا ملصقات، غياب صحائف السلامة، تخزين سيئ، مناطق تبخير غير مضبوطة', 'Chemicals and fumigation', 'Unlabelled containers, missing SDS, poor storage, uncontrolled fumigation areas'],
      ['سلامة الغذاء والنظافة', 'أجسام غريبة، آفات، ضعف النظافة في الإنتاج', 'Food safety and hygiene', 'Foreign bodies, pest activity, poor housekeeping in production'],
      ['البيئة', 'تسريبات، نفايات غير مفروزة، انبعاث غبار، ضوضاء', 'Environment', 'Leaks, unsegregated waste, dust emissions, noise'],
      ['معدات الوقاية والسلوك', 'معدات غير مستخدمة أو تالفة، اختصارات، تصاريح ناقصة', 'PPE and behaviour', 'PPE not worn or damaged, shortcuts, missing permits'],
      ['الجاهزية للطوارئ', 'مخارج محجوبة، لوحات مفقودة، صناديق إسعاف فارغة، غسّالة عيون معطلة', 'Emergency readiness', 'Blocked exits, missing signs, empty first-aid kits, eyewash not working']]
  };
  function guide() {
    const li = a => a.map(x => h('li', {}, x));
    view.replaceChildren(h('div', { cls: 'guide' },
      h('h1', {}, L ? 'How to run a hazard hunt' : 'كيف تنفّذ جولة رصد المخاطر'), h('p', { cls: 'dim' }, L ? 'Safe by choice. Safe together.' : 'السلامة خيارنا، ومعاً نكون آمنين.'),
      h('ol', {}, li(G.steps[L])),
      h('h2', {}, t('risk')), h('dl', {}, ['High', 'Medium', 'Low'].flatMap(k => [h('dt', {}, t(k)), h('dd', {}, t('r' + k))])),
      h('h2', {}, L ? 'Photos' : 'الصور'), h('ul', {}, li(G.photo[L])),
      h('h2', {}, L ? 'What to look for' : 'عمّ تبحث؟'), h('dl', {}, G.cats.flatMap(c => [h('dt', {}, c[L * 2]), h('dd', {}, c[L * 2 + 1])]))));
  }

  /* ---------- التنقل ---------- */
  let shown = '';
  async function route() {
    await flush(); cur = null;
    const [page, id] = location.hash.slice(1).split('/');
    if (page === 'new') return location.replace('#edit/' + uid());
    const from = shown; shown = location.hash;
    document.documentElement.lang = L ? 'en' : 'ar'; document.documentElement.dir = L ? 'ltr' : 'rtl';
    $('#lang').textContent = L ? 'العربية' : 'English';
    const tab = page === 'admin' || page === 'guide' ? page : '';
    $('#nav').replaceChildren(...[['', 'hunts', 'list'], ['guide', 'guide', 'book'], ['admin', 'owner', 'user']].map(([p, k, i]) => h('a', { href: '#' + p, 'aria-current': tab === p ? 'page' : null }, icon(i), t(k))));
    scrollTo(0, 0);
    if (Date.now() - at > 800) $('#toast').classList.remove('on');
    if (page === 'admin') return admin();
    if (page === 'guide') return guide();
    if ((page === 'edit' || page === 'r') && /^[a-z0-9]{20,40}$/.test(id || '')) { back = from === '#admin' ? '#admin' : from === shown ? back : '#'; return openReport(id, page === 'r'); }
    return home();
  }
  $('#lang').addEventListener('click', () => { L = 1 - L; put('hh-lang', L ? 'en' : 'ar'); route(); });
  addEventListener('hashchange', route);
  const resync = async () => { await S.sync(); if (!location.hash.slice(1) && location.hash === shown) home(); };
  addEventListener('online', resync);
  route().then(() => S.cloud && resync());
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
