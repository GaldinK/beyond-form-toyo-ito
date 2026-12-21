// =====================================================================
// REFERENCE PANEL — level 2 of the referencing system.
// Opens above whatever is on screen (info window, model explorer, menu)
// and closes back to it: the visitor's place in the museum is untouched.
//   [data-ref="id"]        → full details of one reference
//   [data-refs="project"]  → all references of a project (VIEW REFERENCES)
//   [data-refs="all"]      → the complete bibliography (SOURCES)
// All content comes from js/data/references.js.
// =====================================================================
import { REFS, PROJECT_REFS, LEVEL_TEXT, UNVERIFIED, IMAGE_CREDITS_NOTE } from '../data/references.js';
import { PROJECTS, IMAGES } from '../data/exhibits.js';

const CATS = {
  A: 'A — Books and architectural monographs',
  B: 'B — Scholarly articles and architectural journals',
  C: 'C — Official architectural and institutional sources',
};
const LEVEL_TAG = { content: 'Content checked', excerpt: 'Summary / abstract checked', catalogue: 'Catalogue-verified' };

function entry(id, opts = {}) {
  const r = REFS[id]; if (!r) return '';
  const rows = [];
  if (r.isbn) rows.push(`<tr><th>ISBN</th><td>${r.isbn}</td></tr>`);
  if (r.doi) rows.push(`<tr><th>DOI</th><td><a href="https://doi.org/${r.doi}" target="_blank" rel="noopener">${r.doi}</a></td></tr>`);
  if (r.pages) rows.push(`<tr><th>Pages</th><td>${r.pages}</td></tr>`);
  if (r.url) rows.push(`<tr><th>Link</th><td><a href="${r.url}" target="_blank" rel="noopener">${r.urlLabel ?? r.url}</a></td></tr>`);
  rows.push(`<tr><th>Supports</th><td>${r.supports}</td></tr>`);
  if (r.note) rows.push(`<tr><th>Note</th><td>${r.note}</td></tr>`);
  rows.push(`<tr><th>Verification</th><td><span class="lvl lvl-${r.level}">${LEVEL_TAG[r.level]}</span> ${LEVEL_TEXT[r.level]}</td></tr>`);
  return `<li class="ref${opts.focus ? ' focus' : ''}" id="ref-${id}"><p class="ref-full">${r.full}</p><table class="ref-meta">${rows.join('')}</table></li>`;
}

export class RefPanel {
  constructor() {
    this.el = document.querySelector('#refs');
    this.body = this.el.querySelector('.refs-body');
    this.backBtn = this.el.querySelector('[data-refs-back]');
    this.stack = [];
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el || e.target.closest('[data-refs-close]')) { this.close(); return; }
      if (e.target.closest('[data-refs-back]')) { this.stack.pop(); const prev = this.stack.pop(); if (prev) this._render(prev); }
    });
    // capture phase so that underlying overlays never see these clicks
    document.addEventListener('click', (e) => {
      const one = e.target.closest('[data-ref]'), set = e.target.closest('[data-refs]');
      if (!one && !set) return;
      e.preventDefault(); e.stopPropagation();
      if (one) this.open({ ref: one.dataset.ref });
      else this.open({ project: set.dataset.refs });
    }, true);
  }
  get isOpen() { return this.el.classList.contains('open'); }
  open(view) {
    if (!this.isOpen) this.stack = [];
    this._render(view);
    this.el.classList.add('open');
  }
  close() { this.el.classList.remove('open'); this.stack = []; }

  _render(view) {
    this.stack.push(view);
    this.backBtn.hidden = this.stack.length < 2;
    let html = '';
    if (view.ref) {
      const r = REFS[view.ref];
      html = `<p class="kicker">Reference</p><h2>${r ? r.short : 'Unknown reference'}</h2><ol class="refs-list">${entry(view.ref, { focus: true })}</ol>
        <p class="refs-foot">This source is also listed under VIEW REFERENCES for each project it supports and in Menu → Sources &amp; bibliography.</p>`;
    } else if (view.project === 'all') {
      html = `<p class="kicker">Sources &amp; bibliography</p><h2>Complete bibliography</h2>
        <p class="refs-intro">Chicago Manual of Style, notes-and-bibliography. Every short citation in the museum links to one of these entries. The verification label states how far each source was checked for this exhibition.</p>`;
      for (const [cat, title] of Object.entries(CATS)) {
        const ids = Object.keys(REFS).filter(id => REFS[id].cat === cat)
          .sort((a, b) => REFS[a].full.replace(/<[^>]+>|[“”"]/g, '').localeCompare(REFS[b].full.replace(/<[^>]+>|[“”"]/g, '')));
        html += `<h3>${title}</h3><ol class="refs-list">${ids.map(id => entry(id)).join('')}</ol>`;
      }
      html += `<h3>D — Photography and architectural drawing credits</h3><p class="refs-intro">${IMAGE_CREDITS_NOTE}</p><ol class="refs-credits">` +
        Object.values(IMAGES).map(im => `<li><b>${im.credit.split(' · ')[0]}</b> ${im.caption}. <span>Original rights holder not yet identified.</span></li>`).join('') +
        `</ol><p class="refs-intro">3D models, the museum building, the city, diagrams and floor plan: original work created for this exhibition (conceptual interpretations, not reconstructions).</p>`;
      html += `<h3>Research leads examined but not cited</h3><ul class="refs-leads">${UNVERIFIED.map(([t, why]) => `<li><p>${t}</p><span>${why}</span></li>`).join('')}</ul>`;
    } else {
      const p = PROJECTS[view.project], ids = PROJECT_REFS[view.project] ?? [];
      html = `<p class="kicker">View references</p><h2>${p ? p.title : 'References'}</h2>
        <p class="refs-intro">The sources behind the descriptions of this project, in Chicago bibliography style. Short citations under each text in the museum point to these entries.</p>
        <ol class="refs-list">${ids.map(id => entry(id)).join('')}</ol>
        <p class="refs-foot"><button class="ref-all" data-refs="all">Open the complete bibliography →</button></p>`;
    }
    this.body.innerHTML = html; this.body.scrollTop = 0;
  }
}
