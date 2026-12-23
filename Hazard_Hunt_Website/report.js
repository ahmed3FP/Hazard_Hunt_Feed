// يعبّئ نموذج Word الأصلي (assets/template.docx) كما هو: نفس الجداول والألوان والشعار والتذييل
(function () {
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const XML = 'http://www.w3.org/XML/1998/namespace';
  const EMU = 635;                       // لكل dxa
  const MAX_W = 2640 * EMU, MAX_H = 1500 * EMU; // مساحة خانة الصورة
  const AR = /[\u0590-\u08FF\uFB1D-\uFEFC]/;
  const clean = s => String(s || '').replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '').trim();
  const kids = (n, name) => [...n.childNodes].filter(c => c.nodeName === name);
  const all = (n, name) => [...n.getElementsByTagName(name)];

  function setText(cell, value) {
    const text = clean(value);
    if (!text) return;
    const doc = cell.ownerDocument;
    const el = (name, at) => { const e = doc.createElementNS(W, name); for (const k in at || {}) e.setAttributeNS(W, k, at[k]); return e; };
    // خانة الكتابة هي ما بين permStart و permEnd
    const run = all(cell, 'w:permStart')[0].nextSibling, p = run.parentNode;
    const old = all(run, 'w:t')[0];
    text.split(/\r?\n/).forEach((line, i) => {
      if (i) run.insertBefore(el('w:br'), old);
      const t = el('w:t'); t.setAttributeNS(XML, 'xml:space', 'preserve'); t.textContent = line;
      run.insertBefore(t, old);
    });
    run.removeChild(old);
    // اتجاه الفقرة حسب أول حرف
    const first = text.match(/[A-Za-z\u0590-\u08FF]/);
    if (first && AR.test(first[0])) {
      let pPr = kids(p, 'w:pPr')[0];
      if (!pPr) { pPr = el('w:pPr'); p.insertBefore(pPr, p.firstChild); }
      pPr.insertBefore(el('w:bidi'), pPr.firstChild);
      kids(run, 'w:rPr')[0].appendChild(el('w:rtl'));
    }
  }

  function setPhoto(cell, photo, rid, name) {
    const [p1, p2] = kids(cell, 'w:p');
    const k = Math.min(MAX_W / photo.w, MAX_H / photo.h);
    const cx = Math.round(photo.w * k), cy = Math.round(photo.h * k);
    all(cell, 'a:blip')[0].setAttributeNS(R, 'r:embed', rid);
    for (const e of [all(cell, 'wp:extent')[0], all(cell, 'a:ext')[0]]) { e.setAttribute('cx', cx); e.setAttribute('cy', cy); }
    all(cell, 'wp:docPr')[0].setAttribute('descr', name);
    // إزالة عبارة Insert photo مع إبقاء نهاية نطاق التحرير
    p1.appendChild(all(p2, 'w:permEnd')[0]);
    cell.removeChild(p2);
    all(p1, 'w:spacing')[0].setAttributeNS(W, 'w:after', '0');
  }

  const dmy = d => d ? d.split('-').reverse().join('/') : '';
  const slug = s => clean(s).replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 40);
  const fileName = r => ['Hazard_Hunt', (r.date || '').replace(/-/g, ''), slug(r.location)].filter(Boolean).join('_') + '.docx';

  async function build(r) {
    const res = await fetch('assets/template.docx');
    if (!res.ok) throw new Error('template ' + res.status);
    const zip = await JSZip.loadAsync(await res.arrayBuffer());
    const parse = async f => new DOMParser().parseFromString(await zip.file(f).async('string'), 'application/xml');
    const save = (f, d) => zip.file(f, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + new XMLSerializer().serializeToString(d.documentElement));
    const doc = await parse('word/document.xml'), rels = await parse('word/_rels/document.xml.rels');
    const body = all(doc, 'w:body')[0];
    const [, details, team, table] = kids(body, 'w:tbl');
    const cells = (t, i) => kids(kids(t, 'w:tr')[i], 'w:tc');

    setText(cells(details, 0)[1], r.location);
    setText(cells(details, 0)[3], dmy(r.date));
    setText(cells(details, 1)[1], r.duration);
    setText(cells(details, 1)[3], clean(r.time) + (clean(r.shift) ? ` (${clean(r.shift)})` : ''));
    setText(cells(details, 2)[1], r.area);
    (r.team || []).slice(0, 3).forEach((m, i) => setText(cells(team, 0)[i + 1], m));

    // صفوف إضافية بنفس تنسيق الصف الثالث، بترقيم متسلسل
    const blank = kids(table, 'w:tr')[3].cloneNode(true);
    let perm = 100, pic = 100;
    for (let i = 3; i < r.findings.length; i++) {
      const row = blank.cloneNode(true);
      all(row, 'w:t')[0].textContent = String(i + 1);
      all(row, 'w:permStart').forEach((s, j) => {
        s.setAttributeNS(W, 'w:id', ++perm);
        all(row, 'w:permEnd')[j].setAttributeNS(W, 'w:id', perm);
      });
      all(row, 'wp:docPr').forEach(d => d.setAttribute('id', ++pic));
      table.appendChild(row);
    }
    r.findings.forEach((f, i) => {
      const c = cells(table, i + 1), n = i + 1;
      setText(c[1], f.desc);
      setText(c[2], [clean(f.cons), f.risk && 'Risk: ' + f.risk].filter(Boolean).join('\n'));
      setText(c[4], [clean(f.action), f.spot && 'Done on the spot'].filter(Boolean).join('\n'));
      setText(c[6], [clean(f.party), f.due && 'By ' + dmy(f.due)].filter(Boolean).join('\n'));
      [['before', 3], ['after', 5]].forEach(([side, col]) => {
        const p = f[side];
        if (!p || !p.data) return;
        const label = side === 'before' ? 'Before' : 'After', rid = `rIdF${n}${label}`, file = `F${n}_${label}.jpg`;
        zip.file('word/media/' + file, p.data.split(',')[1], { base64: true });
        const rel = rels.createElementNS(rels.documentElement.namespaceURI, 'Relationship');
        rel.setAttribute('Id', rid);
        rel.setAttribute('Type', R + '/image');
        rel.setAttribute('Target', 'media/' + file);
        rels.documentElement.appendChild(rel);
        setPhoto(c[col], p, rid, `${(r.date || '').replace(/-/g, '')}_${slug(r.location)}_${file}`);
      });
    });
    save('word/document.xml', doc);
    save('word/_rels/document.xml.rels', rels);
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    return new File([blob], fileName(r), { type: blob.type });
  }
  window.Report = { build, dmy };
})();
