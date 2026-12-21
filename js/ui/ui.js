// =====================================================================
// USER INTERFACE — HUD, information overlay, installation consoles,
// museum map (with click-to-teleport and SVG export), help, tour bar.
// =====================================================================
import { PROJECTS, IMAGES } from '../data/exhibits.js';
import { PROJECT_REFS, citeHTML } from '../data/references.js';
import { ROOMS } from '../world/museum.js';
import { pointInPoly } from '../world/builder.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class UI {
  constructor(world) {
    this.world = world;
    this.roomEl = $('#room-label'); this.promptEl = $('#prompt'); this.toastEl = $('#toast');
    this.modal = $('#modal'); this.modalBody = $('#modal-body');
    this.cp = $('#control-panel'); this.cpBody = $('#cp-body');
    this.mapEl = $('#map'); this.mapCanvas = $('#map-canvas');
    this.lightbox = $('#lightbox');
    this.lightbox.addEventListener('click', () => this.lightbox.classList.remove('open'));
    this.bounds = { x0: -43, x1: 41, z0: -59, z1: 25 };
  }

  // ---------------------------------------------------------- HUD
  setRoom(id) {
    const r = ROOMS[id]; if (!r) return;
    const name = r.parent && !r.short ? r.name : r.name;
    if (this.roomEl.dataset.id !== id) {
      this.roomEl.dataset.id = id; this.roomEl.textContent = name;
      this.roomEl.classList.remove('flash'); void this.roomEl.offsetWidth; this.roomEl.classList.add('flash');
    }
  }
  setPrompt(text, clickMode, explore = false) {
    if (!text) { this.promptEl.classList.remove('show'); this._pk = null; return; }
    const key = `${text}|${clickMode}|${explore}`;
    if (this._pk !== key) {
      this._pk = key;
      this.promptEl.innerHTML = explore
        ? `${clickMode ? 'CLICK' : 'PRESS <kbd>E</kbd>'} TO EXPLORE <small>${esc(text)} · conceptual model</small>`
        : `<kbd>${clickMode ? 'Click' : 'E'}</kbd> ${esc(text)}`;
      this.promptEl.classList.toggle('explore', explore);
    }
    this.promptEl.classList.add('show');
  }
  toast(msg, ms = 2600) {
    this.toastEl.textContent = msg; this.toastEl.classList.add('show');
    clearTimeout(this._tt); this._tt = setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  // ---------------------------------------------------------- information overlay
  openInfo(id) {
    const p = PROJECTS[id]; if (!p) return;
    const imgs = (p.images ?? []).map(k => IMAGES[k]).map(im => `<figure><img src="${im.src}" alt="${esc(im.caption)}" data-cap="${esc(im.caption)}"><figcaption>${esc(im.caption)}<span>${esc(im.credit)} — see Sources, section D. Educational use only.</span></figcaption></figure>`).join('');
    const hasRefs = !!PROJECT_REFS[id];
    this.modalBody.innerHTML = `
      <div class="info-head"><div><p class="kicker">${esc(p.kicker)}</p><h2>${esc(p.title)}</h2></div>
        ${hasRefs ? `<button class="view-refs" data-refs="${id}">VIEW REFERENCES</button>` : ''}</div>
      <table class="meta">${p.meta.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>
      ${citeHTML(p.metaCite)}
      ${imgs ? `<div class="figs">${imgs}</div>` : ''}
      ${p.sections.length > 6 ? `<nav class="toc"><span>In this window</span>${p.sections.map(([h], i) => `<button data-sec="${i}">${esc(h)}</button>`).join('')}</nav>` : ''}
      ${p.sections.map(([h, t, c]) => `<section class="read-block"><h3>${esc(h)}</h3>${t.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}${citeHTML(c)}</section>`).join('')}
      ${hasRefs ? `<div class="refs-cta"><button class="view-refs wide" data-refs="${id}">VIEW ALL PROJECT REFERENCES</button><button class="ghost-link" data-refs="all">Complete bibliography</button></div>` : ''}`;
    this.modalBody.querySelectorAll('img').forEach(img => img.addEventListener('click', () => {
      $('#lightbox img').src = img.src; $('#lightbox p').textContent = img.dataset.cap; this.lightbox.classList.add('open');
    }));
    const blocks = this.modalBody.querySelectorAll('.read-block');
    this.modalBody.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => blocks[+b.dataset.sec].scrollIntoView({ behavior: 'smooth', block: 'start' })));
    this.modal.classList.add('open'); this.modalBody.scrollTop = 0; this.modalBody.parentElement.scrollTop = 0;
  }
  closeInfo() { this.modal.classList.remove('open'); this.lightbox.classList.remove('open'); }
  get infoOpen() { return this.modal.classList.contains('open'); }

  // ---------------------------------------------------------- installation console
  openControls(spec) {
    this.cpSpec = spec; this.renderControls(); this.cp.classList.add('open');
  }
  renderControls() {
    const spec = this.cpSpec; const body = this.cpBody; body.innerHTML = '';
    $('#cp-title').textContent = spec.title;
    const note = document.createElement('p'); note.className = 'cp-note'; note.textContent = spec.note; body.appendChild(note);
    this._dyn = [];
    for (const c of spec.controls) {
      const row = document.createElement('div'); row.className = 'cp-row';
      if (c.type === 'toggle') {
        row.innerHTML = `<label class="switch"><input type="checkbox" ${c.get() ? 'checked' : ''}><span></span>${esc(c.label)}</label>`;
        row.querySelector('input').addEventListener('change', (e) => { c.set(e.target.checked); this._refreshDyn(); });
      } else if (c.type === 'slider') {
        row.innerHTML = `<div class="cp-lab"><span>${esc(c.label)}</span><b></b></div><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.get()}">`;
        const out = row.querySelector('b'), inp = row.querySelector('input');
        out.textContent = c.fmt(c.get());
        inp.addEventListener('input', () => { const v = parseFloat(inp.value); c.set(v); out.textContent = c.fmt(v); this._refreshDyn(); });
      } else if (c.type === 'buttons') {
        row.innerHTML = `<div class="cp-lab"><span>${esc(c.label ?? '')}</span></div><div class="btns"></div>`;
        const wrap = row.querySelector('.btns');
        for (const it of c.items) {
          const b = document.createElement('button'); b.textContent = it.label; if (it.active?.()) b.classList.add('active');
          b.addEventListener('click', () => { if (it.onClick()) this.renderControls(); });
          wrap.appendChild(b);
        }
      } else if (c.type === 'choices') {          // large answer buttons: name + explanation
        row.classList.add('choices');
        for (const it of c.items) {
          const b = document.createElement('button'), on = !!it.active?.(); b.className = 'choice' + (on ? ' active' : ''); b.setAttribute('aria-pressed', on);
          b.innerHTML = `<b>${esc(it.label)}</b><small>${esc(it.text)}</small>`;
          b.addEventListener('click', () => { if (it.onClick()) this.renderControls(); });
          row.appendChild(b);
        }
      } else if (c.type === 'html') {
        const f = typeof c.html === 'function' ? c.html : () => c.html;
        row.innerHTML = f(); if (typeof c.html === 'function') this._dyn.push([row, f]);
      }
      body.appendChild(row);
    }
  }
  _refreshDyn() { for (const [row, f] of this._dyn) row.innerHTML = f(); }
  closeControls() { this.cp.classList.remove('open'); this.cpSpec = null; }
  get controlsOpen() { return this.cp.classList.contains('open'); }

  // ---------------------------------------------------------- map
  toWorld(px, py, W, H) {
    const b = this.bounds, s = Math.min(W / (b.x1 - b.x0), H / (b.z1 - b.z0));
    const ox = (W - (b.x1 - b.x0) * s) / 2, oy = (H - (b.z1 - b.z0) * s) / 2;
    return [(px - ox) / s + b.x0, (py - oy) / s + b.z0];
  }
  drawMap(player, currentRoom) {
    const cv = this.mapCanvas, dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); if (!this._mapG) this._mapG = I18N.hookCanvas(g); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = this.bounds, s = Math.min(W / (b.x1 - b.x0), H / (b.z1 - b.z0));
    const ox = (W - (b.x1 - b.x0) * s) / 2, oy = (H - (b.z1 - b.z0) * s) / 2;
    const P = (x, z) => [ox + (x - b.x0) * s, oy + (z - b.z0) * s];
    g.fillStyle = '#f4f3f0'; g.fillRect(0, 0, W, H);
    // courtyard
    g.fillStyle = '#dfe5d6'; const [cx0, cz0] = P(-22, -27), [cx1, cz1] = P(2, -13); g.fillRect(cx0, cz0, cx1 - cx0, cz1 - cz0);
    g.fillStyle = '#8a9a78'; g.font = `500 ${11}px Inter, Arial`; g.textAlign = 'center'; g.fillText('COURTYARD GARDEN', (cx0 + cx1) / 2, (cz0 + cz1) / 2);
    const curRoot = ROOMS[currentRoom]?.parent ?? currentRoom;
    for (const r of this.world.regions) {
      const root = ROOMS[r.id]?.parent ?? r.id;
      g.fillStyle = root === curRoot ? '#cfe0ec' : (r.id.startsWith('c') ? '#ecebe7' : '#ffffff');
      g.beginPath(); r.poly.forEach(([x, z], i) => { const [X, Y] = P(x, z); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill();
    }
    // route arrows (circulation)
    const route = [[0, 6], [-12, 0], [-25, 0], [-32, -6], [-32, -17], [-32, -28], [-21, -31.5], [-6, -44], [11, -44], [20, -40], [20, -35], [20, -28.5], [20, -15.5], [22, -13], [24, 3], [24, 6], [17.85, 9.67], [10.55, 5.71], [4, 3]];
    g.strokeStyle = 'rgba(63,111,143,0.55)'; g.setLineDash([5, 5]); g.lineWidth = 1.6; g.beginPath();
    route.forEach(([x, z], i) => { const [X, Y] = P(x, z); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); g.setLineDash([]);
    // walls
    const style = { wall: ['#2a2b2e', 2.4], concrete: ['#2a2b2e', 2.4], charcoal: ['#111', 2.6], glass: ['#5b9bc8', 2], window: ['#5b9bc8', 3.4], highwindow: ['#5b9bc8', 1.2], frosted: ['#9fbfd6', 1.6], arch: ['#9a9da2', 1.2], object: ['#9a9da2', 1], metal: ['#7a7e84', 1] };
    const lines = this.world.B.mapLines;
    for (const l of [...lines.filter(l => l.kind !== 'window'), ...lines.filter(l => l.kind === 'window')]) {
      const [c, w] = style[l.kind] ?? ['#555', 1]; g.strokeStyle = c; g.lineWidth = w;
      g.beginPath(); g.moveTo(...P(l.x1, l.z1)); g.lineTo(...P(l.x2, l.z2)); g.stroke();
    }
    for (const c of this.world.B.circles) { g.strokeStyle = '#9a9da2'; g.lineWidth = 1; g.beginPath(); g.arc(...P(c.x, c.z), c.r * s, 0, 7); g.stroke(); }
    // labels
    const labels = { atrium: [0, 3.5, 'ATRIUM'], g1: [-32, -6, '01'], g2: [-21, -50.5, '02'], g3: [20, -50, '03'], g4a: [20, -25.4, '04A'], g4b: [33.5, -13, '04B'], refl: [24, 15.3, '05'] };
    const names = { atrium: 'Entrance', g1: 'Origins of Form', g2: 'Structure & Transparency', g3: 'Geometry', g4a: 'Tower of Winds', g4b: 'Tama Library', refl: 'Reflection' };
    for (const [id, [x, z, t]] of Object.entries(labels)) {
      const [X, Y] = P(x, z); g.textAlign = 'center';
      g.fillStyle = '#3f6f8f'; g.font = `700 ${14}px Inter, Arial`; g.fillText(t, X, Y);
      g.fillStyle = '#444'; g.font = `500 ${10.5}px Inter, Arial`; g.fillText(names[id], X, Y + 13);
    }
    // north arrow
    g.fillStyle = '#2a2b2e'; g.font = '600 12px Inter, Arial'; g.fillText('N', W - 26, 22); g.beginPath(); g.moveTo(W - 26, 26); g.lineTo(W - 31, 40); g.lineTo(W - 21, 40); g.closePath(); g.fill();
    // scale bar 10 m
    const [sx] = P(-40, 0); g.fillRect(sx, H - 24, 10 * s, 3); g.textAlign = 'left'; g.fillText('10 m', sx, H - 30);
    // visitor
    const [px, py] = P(player.pos.x, player.pos.z);
    g.save(); g.translate(px, py); g.rotate(-player.yaw);
    g.fillStyle = 'rgba(214,75,58,0.18)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 34, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); g.closePath(); g.fill();
    g.fillStyle = '#d64b3a'; g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fill();
    g.restore();
  }
  mapClick(e) {
    const r = this.mapCanvas.getBoundingClientRect();
    const [x, z] = this.toWorld(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
    for (const reg of this.world.regions) if (pointInPoly(x, z, reg.poly)) { const id = ROOMS[reg.id]?.parent ?? reg.id; return id; }
    return null;
  }

  // SVG floor plan (same data as the 3D model) — used for the documentation
  planSVG() {
    const b = this.bounds, s = 10, W = (b.x1 - b.x0) * s, H = (b.z1 - b.z0) * s;
    const P = (x, z) => `${Math.round((x - b.x0) * s)},${Math.round((z - b.z0) * s)}`;
    let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 60}" width="${W}" height="${H + 60}" font-family="Arial, sans-serif">\n<rect width="100%" height="100%" fill="#f4f3f0"/>\n`;
    o += `<rect x="${(-22 - b.x0) * s}" y="${(-27 - b.z0) * s}" width="${24 * s}" height="${14 * s}" fill="#dfe5d6"/><text x="${(-10 - b.x0) * s}" y="${(-20 - b.z0) * s}" font-size="12" text-anchor="middle" fill="#6f7f5f">COURTYARD GARDEN (open to sky)</text>\n`;
    for (const r of this.world.regions) o += `<polygon points="${r.poly.map(([x, z]) => P(x, z)).join(' ')}" fill="${r.id.startsWith('c') ? '#ecebe7' : '#ffffff'}"/>\n`;
    const style = { wall: ['#2a2b2e', 3], concrete: ['#2a2b2e', 3], charcoal: ['#111', 3.2], glass: ['#5b9bc8', 2.4], frosted: ['#9fbfd6', 2], arch: ['#9a9da2', 1.4], object: ['#9a9da2', 1.2], metal: ['#7a7e84', 1], window: ['#5b9bc8', 4.5], highwindow: ['#5b9bc8', 1.4] };
    const paths = {};
    for (const l of this.world.B.mapLines) (paths[l.kind] ??= []).push(`M${P(l.x1, l.z1)}L${P(l.x2, l.z2)}`);
    for (const [k, d] of Object.entries(paths)) { const [c, w] = style[k] ?? ['#555', 1]; o += `<path d="${d.join('')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="square"/>\n`; }
    for (const c of this.world.B.circles) o += `<circle cx="${Math.round((c.x - b.x0) * s)}" cy="${Math.round((c.z - b.z0) * s)}" r="${Math.round(c.r * s)}" fill="none" stroke="#9a9da2"/>`;
    o += '\n';
    const route = [[0, 6], [-12, 0], [-25, 0], [-32, -6], [-32, -17], [-32, -28], [-21, -31.5], [-6, -44], [11, -44], [20, -40], [20, -35], [20, -28.5], [20, -15.5], [22, -13], [24, 3], [24, 6], [17.85, 9.67], [10.55, 5.71], [4, 3]];
    o += `<polyline points="${route.map(([x, z]) => P(x, z)).join(' ')}" fill="none" stroke="#3f6f8f" stroke-width="2" stroke-dasharray="8 6" opacity="0.7"/>\n`;
    const labels = [[0, 4, 'ENTRANCE ATRIUM', 'h 8 m · oculus'], [-32, -6, '01 ORIGINS OF FORM', 'h 4.8 m'], [-21, -50.5, '02 STRUCTURE & TRANSPARENCY', 'h 10 m'], [2.5, -46.5, 'GLASS BRIDGE', ''], [20, -50, '03 GEOMETRY', 'h 7 m'], [20, -25.6, '04A TOWER OF WINDS', 'dark drum, h 6 m'], [29, -13.2, '04B TAMA LIBRARY', 'arch field, h 6 m'], [24, 15.3, '05 REFLECTION', 'h 5 m'], [0, 17, 'ENTRANCE ↑', '']];
    for (const [x, z, t, sub] of labels) o += `<text x="${((x - b.x0) * s).toFixed(0)}" y="${((z - b.z0) * s).toFixed(0)}" font-size="14" font-weight="700" text-anchor="middle" fill="#3f6f8f">${esc(t)}</text><text x="${((x - b.x0) * s).toFixed(0)}" y="${((z - b.z0) * s + 15).toFixed(0)}" font-size="11" text-anchor="middle" fill="#555">${sub}</text>\n`;
    o += `<rect x="20" y="${H + 25}" width="${10 * s}" height="4" fill="#2a2b2e"/><text x="20" y="${H + 20}" font-size="12">10 m</text>`;
    o += `<text x="${W - 20}" y="${H + 40}" font-size="12" text-anchor="end" fill="#555">BEYOND FORM — conceptual floor plan · walls black · glass walls blue · windows thick blue (clerestories over walls) · arches grey · dashed = visitor route · city surrounds the site beyond ≈90 m</text>\n</svg>`;
    return I18N.lang === 'en' ? o : o.replace(/>([^<>\n]+)<\/text>/g, (m, s) => `>${esc(I18N.t(s.replace(/&amp;/g, '&')))}</text>`);
  }

  // Presentation floor plan for the introduction (screen 05): same geometry as the
  // 3D model (regions, wall lines, windows), plus entrance, start point and an
  // animated visitor route.
  presentationPlan() {
    const b = { x0: -46, x1: 44, z0: -62, z1: 29 }, s = 10, W = (b.x1 - b.x0) * s, H = (b.z1 - b.z0) * s;
    const X = (x) => Math.round((x - b.x0) * s), Y = (z) => Math.round((z - b.z0) * s), P = (x, z) => `${X(x)},${Y(z)}`;
    let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" font-family="Inter, Arial, sans-serif">`;
    o += `<defs><marker id="pl-arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1f2124"/></marker></defs>`;
    // courtyard
    o += `<rect x="${X(-22)}" y="${Y(-27)}" width="${24 * s}" height="${14 * s}" fill="#dfe5d6"/><text x="${X(-10)}" y="${Y(-20) + 4}" font-size="16" letter-spacing="2" text-anchor="middle" fill="#7f8f6f">COURTYARD GARDEN</text><text x="${X(-10)}" y="${Y(-20) + 22}" font-size="11" text-anchor="middle" fill="#8f9a84">open to the sky</text>`;
    // entrance canopy
    o += `<rect x="${X(-4.5)}" y="${Y(12)}" width="${9 * s}" height="${6 * s}" fill="none" stroke="#9a9da2" stroke-dasharray="6 5"/>`;
    // rooms and passages (circulation spaces tinted)
    for (const r of this.world.regions) o += `<polygon points="${r.poly.map(([x, z]) => P(x, z)).join(' ')}" fill="${r.id.startsWith('c') ? '#e9eef2' : '#ffffff'}"/>`;
    // everything below is read from the built 3D geometry (Builder.mapLines / overhead / circles / stands)
    const B = this.world.B, seg = (l) => `M${P(l.x1, l.z1)}L${P(l.x2, l.z2)}`;
    const by = {}; for (const l of B.mapLines) (by[l.kind] ??= []).push(l);
    const pathOf = (list) => list.map(seg).join('');
    // 1 · overhead (above the cut plane): skylights, roof beams, lintels over openings — thin dashed
    const ov = B.overhead ?? [];
    const sky = ov.filter(e => e.kind === 'skyC').map(c => `<circle cx="${X(c.x)}" cy="${Y(c.z)}" r="${Math.round(c.r * s)}"/><path d="M${P(c.x - c.r * 0.7, c.z - c.r * 0.7)}L${P(c.x + c.r * 0.7, c.z + c.r * 0.7)}M${P(c.x - c.r * 0.7, c.z + c.r * 0.7)}L${P(c.x + c.r * 0.7, c.z - c.r * 0.7)}"/>`).join('')
      + ov.filter(e => e.kind === 'skyR').map(r => `<rect x="${X(r.x0)}" y="${Y(r.z0)}" width="${X(r.x1) - X(r.x0)}" height="${Y(r.z1) - Y(r.z0)}"/>`).join('');
    o += `<g fill="none" stroke="#7fa6c2" stroke-width="1" stroke-dasharray="5 4">${sky}</g>`;
    const beams = ov.filter(e => e.kind === 'beam');
    if (beams.length) o += `<path d="${pathOf(beams)}" stroke="#b9bcc0" stroke-width="0.8" stroke-dasharray="6 4" fill="none"/>`;
    const opens = ov.filter(e => e.kind === 'opening');
    if (opens.length) o += `<path d="${pathOf(opens)}" stroke="#2a2b2e" stroke-width="0.8" stroke-dasharray="4 3" fill="none"/>`;
    // 2 · furniture / objects / arch lines (light)
    if (by.object) o += `<path d="${pathOf(by.object)}" stroke="#a4a7ab" stroke-width="1.1" fill="none"/>`;
    for (const c of B.circles) o += `<circle cx="${X(c.x)}" cy="${Y(c.z)}" r="${Math.round(c.r * s)}" fill="none" stroke="#a4a7ab" stroke-width="1.1"/>`;
    if (by.arch) {
      o += `<path d="${pathOf(by.arch)}" stroke="#a4a7ab" stroke-width="1" stroke-dasharray="2 3" fill="none"/>`;
      // structural piers where the arch lines cross (0.4 m)
      const vx = [...new Set(by.arch.filter(l => Math.abs(l.x1 - l.x2) < 1e-3).map(l => l.x1))], hz = [...new Set(by.arch.filter(l => Math.abs(l.z1 - l.z2) < 1e-3).map(l => l.z1))];
      o += `<g fill="#55585d">${vx.flatMap(x => hz.map(z => `<rect x="${X(x) - 2}" y="${Y(z) - 2}" width="4" height="4"/>`)).join('')}</g>`;
    }
    // 3 · glazing: double line with the pane between (curtain walls, windows), dashed for high clerestories
    const glaze = (list, w) => list?.length ? `<path d="${pathOf(list)}" stroke="#5b9bc8" stroke-width="${w}" fill="none" stroke-linecap="butt"/><path d="${pathOf(list)}" stroke="#fff" stroke-width="${w - 1.8}" fill="none" stroke-linecap="butt"/><path d="${pathOf(list)}" stroke="#5b9bc8" stroke-width="0.8" fill="none"/>` : '';
    o += glaze(by.glass, 4.4) + glaze(by.frosted, 3.2).replaceAll('#5b9bc8', '#9fbfd6');
    if (by.highwindow) o += `<path d="${pathOf(by.highwindow)}" stroke="#5b9bc8" stroke-width="1.2" stroke-dasharray="7 4" fill="none" transform="translate(0,0)"/>`;
    // 4 · cut walls: solid poché at true thickness (min. 3.6 px so the hierarchy reads), heaviest line weight
    for (const [k, col] of [['wall', '#2a2b2e'], ['concrete', '#2a2b2e'], ['charcoal', '#111']]) {
      const groups = {}; for (const l of by[k] ?? []) (groups[(l.t ?? 0.3).toFixed(2)] ??= []).push(l);
      for (const [t, list] of Object.entries(groups)) o += `<path d="${pathOf(list)}" stroke="${col}" stroke-width="${Math.max(3.6, t * s + 0.8).toFixed(1)}" fill="none" stroke-linecap="square"/>`;
    }
    if (by.metal) o += `<path d="${pathOf(by.metal)}" stroke="#7a7e84" stroke-width="1" fill="none"/>`;
    o += glaze(by.window, 5.4).replace('stroke-linecap="butt"', 'stroke-linecap="butt"');
    // interactive model stands (from the museum)
    for (const st of this.world.stands ?? []) o += `<g><rect x="${X(st.x) - 7}" y="${Y(st.z) - 7}" width="14" height="14" fill="#fff" stroke="#b8860b" stroke-width="1.6"/><text x="${X(st.x)}" y="${Y(st.z) + 4}" font-size="10" font-weight="700" text-anchor="middle" fill="#b8860b">M</text></g>`;
    // visitor route
    const route = [[0, 9.5], [0, 6], [-12, 0], [-25, 0], [-32, -6], [-32, -17], [-32, -28], [-21, -31.5], [-6, -44], [11, -44], [20, -40], [20, -35], [20, -28.5], [20, -15.5], [22, -13], [24, 3], [24, 6], [17.85, 9.67], [10.55, 5.71], [4, 3]];
    const d = 'M' + route.map(([x, z]) => P(x, z)).join('L');
    o += `<path class="pl-draw" pathLength="1000" d="${d}" fill="none" stroke="#3f6f8f" stroke-width="2.4" stroke-dasharray="9 7" opacity="0.55" stroke-linejoin="round"/>`;
    o += `<path class="pl-route-anim" pathLength="1000" d="${d}" fill="none" stroke="#3f6f8f" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`;
    o += `<circle r="7" fill="#3f6f8f" stroke="#fff" stroke-width="2"><animateMotion dur="18s" repeatCount="indefinite" rotate="auto" path="${d}"/></circle>`;
    // labels (white halo keeps them readable over walls)
    const lab = (x, z, t, sub, big = true) => `<g text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="6" stroke-linejoin="round"><text x="${X(x)}" y="${Y(z)}" font-size="${big ? 21 : 16}" font-weight="700" letter-spacing="1.2" fill="#3f6f8f">${esc(t)}</text>${sub ? `<text x="${X(x)}" y="${Y(z) + 23}" font-size="17" fill="#2a2b2e">${esc(sub)}</text>` : ''}</g>`;
    const note = (x, z, t) => `<text x="${X(x)}" y="${Y(z)}" font-size="12.5" text-anchor="middle" fill="#6b6e73" paint-order="stroke" stroke="#fff" stroke-width="4">${esc(t)}</text>`;
    o += lab(0, -6, 'ENTRANCE ATRIUM', 'circular hall · oculus') + note(0, -1.2, 'Ø 24 m · h 8 m');
    o += lab(-32, -11, 'GALLERY 01', 'The Origins of Form') + note(-32, -6.4, 'h 4.8 m · 4 skylights');
    o += lab(-21, -51.5, 'GALLERY 02', 'Structure and Transparency') + note(-21, -46.6, '30 × 26 m · h 10 m · roof slots');
    o += lab(2.5, -48.6, 'glass bridge', '', false) + note(2.5, -40.6, 'glazed both sides');
    o += lab(20, -52, 'GALLERY 03', 'Geometry and Experimentation') + note(20, -36.6, '18 × 18 m · h 7 m · diagonal roof beams');
    o += lab(20, -22.6, 'GALLERY 04 · ZONE A', 'Architecture and Environment') + note(20, -18.2, 'dark drum Ø 13 m · h 6 m');
    o += lab(31, -9.6, 'GALLERY 04 · ZONE B', 'Tama Library') + note(25, 1.9, '22 × 18 m · h 6 m · arch field');
    o += lab(24, 17.4, 'FINAL REFLECTION', 'Gallery 05 · panoramic window') + note(24, 21.4, 'Ø 14 m · h 5 m');
    // main entrance + start position
    o += `<line x1="${X(0)}" y1="${Y(26)}" x2="${X(0)}" y2="${Y(13.2)}" stroke="#1f2124" stroke-width="2.2" marker-end="url(#pl-arr)"/>`;
    o += `<g paint-order="stroke" stroke="#f4f3f0" stroke-width="5"><text x="${X(1.2)}" y="${Y(24.6)}" font-size="18" font-weight="700" letter-spacing="1.5" fill="#1f2124">MAIN ENTRANCE</text><text x="${X(1.2)}" y="${Y(24.6) + 20}" font-size="15" fill="#555">under the canopy</text></g>`;
    o += `<circle class="pl-start-ring" cx="${X(0)}" cy="${Y(9.5)}" r="11" fill="none" stroke="#d64b3a" stroke-width="2"/><circle cx="${X(0)}" cy="${Y(9.5)}" r="7.5" fill="#d64b3a" stroke="#fff" stroke-width="2"/>`;
    o += `<g paint-order="stroke" stroke="#fff" stroke-width="5"><text x="${X(-1.6)}" y="${Y(9.5) + 5}" font-size="17" font-weight="700" text-anchor="end" fill="#d64b3a">START · YOU ARE HERE</text></g>`;
    // north arrow + scale bar
    o += `<g transform="translate(${W - 50},50)"><circle r="22" fill="none" stroke="#2a2b2e" stroke-width="1"/><path d="M0 -17L7 10L0 5L-7 10z" fill="#2a2b2e"/><text y="-28" font-size="13" font-weight="700" text-anchor="middle" fill="#2a2b2e">N</text></g>`;
    o += `<g transform="translate(40,${H - 34})"><rect width="${5 * s}" height="5" fill="#2a2b2e"/><rect x="${5 * s}" width="${5 * s}" height="5" fill="none" stroke="#2a2b2e"/><text y="-8" font-size="12" fill="#2a2b2e">0</text><text x="${10 * s}" y="-8" font-size="12" text-anchor="middle" fill="#2a2b2e">10 m</text></g>`;
    return o + '</svg>';
  }
}
