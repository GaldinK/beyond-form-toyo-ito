// =====================================================================
// LANGUAGE — English / Albanian (shqip). Plain script, loaded first.
// English stays the source text everywhere in the code. The Albanian text
// lives in js/data/sq.js (window.SQ = { "English text": "Teksti shqip" }).
//   I18N.t(text)        → text in the current language (used by the 3D panels)
//   I18N.set('sq'|'en') → switches everything that is on screen
//   I18N.onChange(fn)   → repaint hooks (canvas panels, map, narration)
// Page text is translated automatically, including text added later.
// Anything without a translation stays in English and is listed in I18N.missing.
// =====================================================================
(function () {
  const KEY = 'beyondform.lang';
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const dict = new Map(Object.entries(window.SQ ?? {}).map(([k, v]) => [norm(k), v]));
  const patterns = window.SQ_PATTERNS ?? [];
  const missing = new Set(), missingHtml = new Set(), subs = [];
  let lang = 'en';
  const title = document.title;

  function t(s) {
    if (lang === 'en' || typeof s !== 'string') return s;
    const k = norm(s); if (!k) return s;
    const hit = dict.get(k); if (hit !== undefined) return hit;
    for (const [re, fn] of patterns) { const m = k.match(re); if (m) return fn(m, t); }
    if (/[A-Za-z]{2}/.test(k)) missing.add(k);
    return s;
  }

  // ------------------------------------------------ page text
  // For each text node / element / attribute the English original is remembered,
  // so switching back always restores exactly what was there.
  const texts = new WeakMap(), htmls = new WeakMap(), attrs = new WeakMap();
  const SKIP = 'script, style, canvas, [data-noi18n], .ref-full, .cite-link, .refs-leads p';
  const ATTRS = ['title', 'alt', 'aria-label'];
  const INLINE = /^(B|I|KBD|EM|STRONG|SPAN|SMALL)$/;

  function visitText(n) {
    const rec = texts.get(n), src = rec && n.data === rec.out ? rec.en : n.data;
    const k = norm(src); if (!k) return;
    const tr = t(k), out = tr === k ? src : src.match(/^\s*/)[0] + tr + src.match(/\s*$/)[0];
    texts.set(n, { en: src, out });
    if (n.data !== out) n.data = out;
  }
  // sentences with inline tags (<b>, <kbd> …) are translated as a whole
  function visitHtml(el) {
    const rec = htmls.get(el);
    if (!el.children.length) return false;
    if (rec && el.innerHTML === rec.out) {
      if (lang === 'en') { el.innerHTML = rec.en; htmls.delete(el); return false; }
      return true;
    }
    if (lang === 'en' || !/^(P|LI|TD|SPAN)$/.test(el.tagName)) return false;
    if (![...el.children].every(c => INLINE.test(c.tagName) && !c.id)) return false;
    const en = el.innerHTML, hit = dict.get(norm(en));
    if (hit === undefined) { if ([...el.childNodes].some(c => c.nodeType === 3 && norm(c.data).length > 3)) missingHtml.add(norm(en)); return false; }
    el.innerHTML = hit; htmls.set(el, { en, out: el.innerHTML });
    return true;
  }
  function visitAttrs(el) {
    for (const a of ATTRS) if (el.hasAttribute(a)) {
      const cur = el.getAttribute(a), all = attrs.get(el) ?? {}, rec = all[a];
      const en = rec && cur === rec.out ? rec.en : cur, out = t(en);
      all[a] = { en, out }; attrs.set(el, all);
      if (cur !== out) el.setAttribute(a, out);
    }
  }
  function visit(n) {
    if (n.nodeType === 3) { if (n.parentElement && !n.parentElement.closest(SKIP)) visitText(n); return; }
    if (n.nodeType !== 1 || n.matches(SKIP)) return;
    visitAttrs(n);
    if (visitHtml(n)) return;
    for (const c of [...n.childNodes]) visit(c);
  }
  function process(records) {
    const seen = new Set();
    for (const r of records) {
      if (r.type === 'attributes') { if (!r.target.closest(SKIP)) visitAttrs(r.target); }
      else if (r.type === 'characterData') seen.add(r.target);
      else r.addedNodes.forEach(n => seen.add(n));
    }
    for (const n of seen) if (n.isConnected && !n.parentElement?.closest(SKIP)) visit(n);
  }
  const obs = new MutationObserver((records) => { if (lang !== 'en') { process(records); obs.takeRecords(); } });

  // ------------------------------------------------ switching
  function sync() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  }
  function set(l) {
    l = l === 'sq' ? 'sq' : 'en'; if (l === lang) return;
    if (lang !== 'en') process(obs.takeRecords());
    lang = l;
    try { localStorage.setItem(KEY, l); } catch {}
    visit(document.body); obs.takeRecords();
    document.title = t(title); sync();
    subs.forEach(f => f(lang));
  }
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-lang]'); if (b) { set(b.dataset.lang); b.blur(); } });
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // canvas helper: every fillText on this context is translated, and kept inside maxW
  function hookCanvas(ctx, right = () => ctx.canvas.width * 0.98) {
    const raw = ctx.fillText.bind(ctx);
    ctx.fillText = (s, x, y, maxW) => {
      s = t(String(s));
      if (lang !== 'en' && maxW === undefined && ctx.textAlign !== 'center' && ctx.textAlign !== 'right') maxW = Math.max(10, right() - x);
      maxW === undefined ? raw(s, x, y) : raw(s, x, y, maxW);
    };
    return ctx;
  }

  window.I18N = { t, set, hookCanvas, missing, missingHtml, get lang() { return lang; }, onChange(f) { subs.push(f); } };
  sync();
  let start = new URLSearchParams(location.search).get('lang');
  if (!start) try { start = localStorage.getItem(KEY); } catch {}
  window.I18N.start = start === 'sq' ? 'sq' : 'en';   // applied by intro.js once the slides exist
})();
