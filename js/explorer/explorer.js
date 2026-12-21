// =====================================================================
// MODEL EXPLORER — opened from a model stand ("PRESS E TO EXPLORE").
// Its own small WebGL view: rotate (drag), zoom (wheel / buttons), pan
// (right-drag), view presets, layer visibility, horizontal section cut,
// annotations, project-specific controls and the project text.
// The museum keeps running underneath; closing returns to the walk.
// =====================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildModel } from './models.js';
import { citeHTML } from '../data/references.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ease = (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

export class ModelExplorer {
  constructor({ ctx = {}, onClose, onInfo }) {
    this.ctx = ctx; this.onClose = onClose; this.onInfo = onInfo;
    this.root = $('#explorer'); this.stage = $('.ex-stage', this.root); this.notesEl = $('.ex-notes', this.root);
    this.side = $('.ex-panel', this.root);
    this.models = {}; this.open = false; this.showNotes = true; this.autoRotate = false;
    this.root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ex]'); if (!b) return;
      const a = b.dataset.ex;
      if (a === 'close') this.onClose?.();
      else if (a === 'reset') this.flyTo(this.model.view);
      else if (a === 'plan') this.flyTo({ ...this.model.view, polar: 0.5, az: 180 });
      else if (a === 'elev') this.flyTo({ ...this.model.view, polar: 88 });
      else if (a === 'axo') this.flyTo({ ...this.model.view, polar: 55, az: 225 });
      else if (a === 'zin') this.zoom(0.8); else if (a === 'zout') this.zoom(1.25);
      else if (a === 'spin') { this.autoRotate = !this.autoRotate; b.classList.toggle('active', this.autoRotate); }
      else if (a === 'tab-explore' || a === 'tab-about') this.tab(a === 'tab-about' ? 'about' : 'explore');
      else if (a === 'info') this.onInfo?.(this.model.infoId);
    });
  }

  _init() {
    if (this.renderer) return;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
    r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 100); r.clippingPlanes = [];
    this.stage.prepend(r.domElement);
    const sc = this.scene = new THREE.Scene();
    sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.45;
    this.hemi = new THREE.HemisphereLight(0xf2f4f6, 0xa59d92, 0.7); sc.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xfff3e3, 1.6); sun.position.set(-10, 18, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
    sc.add(sun);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.ShadowMaterial({ opacity: 0.18 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
    this.gridH = new THREE.PolarGridHelper(16, 16, 8, 64, 0xc9c6bf, 0xdedbd4); this.gridH.position.y = -0.005; sc.add(this.gridH);
    this.cam = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    const c = this.controls = new OrbitControls(this.cam, r.domElement);
    c.enableDamping = true; c.dampingFactor = 0.08; c.minDistance = 3; c.maxDistance = 60; c.maxPolarAngle = Math.PI * 0.495; c.screenSpacePanning = true;
    c.addEventListener('start', () => { this.fly = null; });
    new ResizeObserver(() => this._resize()).observe(this.stage);
    this.clock = new THREE.Clock();
  }
  _resize() {
    if (!this.renderer) return;
    const w = this.stage.clientWidth, h = this.stage.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.renderer.domElement.style.width = w + 'px'; this.renderer.domElement.style.height = h + 'px';
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }

  show(key) {
    this._init();
    if (this.model) this.scene.remove(this.model.group);
    const m = this.model = this.models[key] ??= buildModel(key, this.ctx);
    this.scene.add(m.group);
    this.height = new THREE.Box3().setFromObject(m.group).max.y;
    this.cutV = 1; this.renderer.clippingPlanes = [];
    this.root.classList.toggle('dark', !!m.dark);
    this._panel(); this.tab('explore');
    this.root.classList.add('open'); this.open = true;
    requestAnimationFrame(() => this.root.classList.add('in'));
    this._resize();
    // cinematic entry: start wide and turned, ease into the presentation view
    const v = m.view; this._setCam({ ...v, dist: v.dist * 1.9, az: v.az - 50, polar: Math.max(20, v.polar - 22) });
    this.flyTo(v, 1.6);
    this.clock.getDelta(); this.key = key;
    const token = this.token = (this.token ?? 0) + 1;
    clearTimeout(this.coverT); this.coverT = setTimeout(() => { if (this.open) this.covering = true; }, 500);
    const loop = () => { if (!this.open || token !== this.token) return; requestAnimationFrame(loop); this._frame(); };
    loop();
  }
  hide() {
    this.root.classList.remove('in'); this.open = false; this.covering = false; clearTimeout(this.coverT);
    setTimeout(() => { if (!this.open) this.root.classList.remove('open'); }, 450);
  }

  _sph(v) { const p = THREE.MathUtils.degToRad(v.polar), a = THREE.MathUtils.degToRad(v.az); return new THREE.Vector3(Math.sin(p) * Math.cos(a), Math.cos(p), Math.sin(p) * Math.sin(a)).multiplyScalar(v.dist).add(new THREE.Vector3(...v.target)); }
  _setCam(v) { this.cam.position.copy(this._sph(v)); this.controls.target.set(...v.target); this.cam.lookAt(this.controls.target); this.controls.update(); }
  flyTo(v, dur = 1.1) {
    const from = { pos: this.cam.position.clone(), tgt: this.controls.target.clone() };
    this.fly = { t: 0, dur, from, to: { pos: this._sph(v), tgt: new THREE.Vector3(...v.target) } };
  }
  zoom(k) { const t = this.controls.target, d = this.cam.position.clone().sub(t).multiplyScalar(k); const len = THREE.MathUtils.clamp(d.length(), this.controls.minDistance, this.controls.maxDistance); this.fly = { t: 0, dur: 0.45, from: { pos: this.cam.position.clone(), tgt: t.clone() }, to: { pos: t.clone().add(d.setLength(len)), tgt: t.clone() } }; }

  _frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime, m = this.model;
    if (this.fly) {
      const f = this.fly; f.t += dt / f.dur; const u = ease(Math.min(1, f.t));
      this.cam.position.lerpVectors(f.from.pos, f.to.pos, u); this.controls.target.lerpVectors(f.from.tgt, f.to.tgt, u);
      if (f.t >= 1) this.fly = null;
    }
    this.controls.autoRotate = this.autoRotate; this.controls.autoRotateSpeed = 0.8;
    this.controls.update();
    m.update(dt, t);
    if (m.dark) { const n = m.night ?? 0.9; this.root.style.setProperty('--ex-bg', `hsl(220 14% ${Math.round(88 - n * 80)}%)`); this.hemi.intensity = 0.7 - n * 0.55; this.sun.intensity = 1.6 - n * 1.4; this.renderer.toneMappingExposure = 0.95 + n * 0.2; }
    else { this.root.style.removeProperty('--ex-bg'); this.hemi.intensity = 0.7; this.sun.intensity = 1.6; this.renderer.toneMappingExposure = 0.95; }
    this.renderer.render(this.scene, this.cam);
    this._notes();
    if (this._live && (this._liveT = (this._liveT ?? 0) + dt) > 0.15) { this._liveT = 0; this._live.forEach(([el, f]) => { el.innerHTML = f(); }); }
  }
  _notes() {
    const els = this.notesEl.children, w = this.stage.clientWidth, h = this.stage.clientHeight, v = new THREE.Vector3();
    (this.model.notes ?? []).forEach((n, i) => {
      const el = els[i]; if (!el) return;
      const layer = n.layer != null ? this.model.layers[n.layer] : null;
      const vis = this.showNotes && (!layer || this._layerOn(layer)) && n.p[1] <= this.height * this.cutV + 0.01;
      v.set(...n.p); if (layer?.obj) v.add(layer.obj.position); v.project(this.cam);
      const on = vis && v.z < 1;
      el.style.opacity = on ? 1 : 0;
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
    });
  }
  _layerOn(l) { return l.obj ? l.obj.visible : l.get(); }

  tab(which) {
    this.root.querySelectorAll('[data-ex^=tab-]').forEach(b => b.classList.toggle('active', b.dataset.ex === 'tab-' + which));
    $('.ex-explore', this.root).hidden = which !== 'explore'; $('.ex-about', this.root).hidden = which !== 'about';
  }

  _panel() {
    const m = this.model;
    $('.ex-title', this.root).textContent = m.title; $('.ex-sub', this.root).textContent = m.sub;
    $('.ex-about', this.root).innerHTML = m.about.map(([h, t, c]) => `<h4>${esc(h)}</h4><p>${esc(t)}</p>${citeHTML(c)}`).join('') +
      `<p class="ex-honest">Educational, conceptual interpretation based on the sources cited — not a survey-accurate replica.</p>` +
      `<button class="view-refs" data-refs="${m.infoId}">VIEW REFERENCES</button><button class="ex-link" data-ex="info">Open the full project record (figures &amp; READ section) →</button>`;
    const box = $('.ex-explore', this.root); box.innerHTML = '';
    this._live = [];
    const section = (title) => { const s = document.createElement('div'); s.className = 'ex-sec'; s.innerHTML = `<h5>${esc(title)}</h5>`; box.appendChild(s); return s; };
    // layers
    const ls = section('Show / hide elements');
    m.layers.forEach(l => {
      const row = document.createElement('label'); row.className = 'switch';
      row.innerHTML = `<input type="checkbox" ${this._layerOn(l) ? 'checked' : ''}><span></span>${esc(l.label)}`;
      row.querySelector('input').addEventListener('change', (e) => { if (l.obj) l.obj.visible = e.target.checked; else l.set(e.target.checked); });
      ls.appendChild(row);
    });
    // project-specific
    if (m.controls?.length) this._controls(section('Investigate'), m.controls);
    // generic tools
    const gs = section('Section and annotations');
    this._controls(gs, [
      { type: 'slider', label: 'Horizontal section cut', min: 0.08, max: 1, step: 0.01, fmt: v => v > 0.98 ? 'off' : `at ${Math.round(v * 100)}% height`, get: () => this.cutV,
        set: v => { this.cutV = v; this.cut.constant = this.height * v + 0.001; this.renderer.clippingPlanes = v > 0.98 ? [] : [this.cut]; } },
      { type: 'toggle', label: 'Annotations', get: () => this.showNotes, set: v => { this.showNotes = v; } },
    ]);
    this.notesEl.innerHTML = (m.notes ?? []).map(n => `<div class="ex-note"><span>${esc(n.t)}</span></div>`).join('');
    $('[data-ex=spin]', this.root).classList.toggle('active', this.autoRotate);
  }
  _controls(box, list) {
    for (const c of list) {
      const row = document.createElement('div'); row.className = 'ex-row';
      if (c.type === 'toggle') {
        row.innerHTML = `<label class="switch"><input type="checkbox" ${c.get() ? 'checked' : ''}><span></span>${esc(c.label)}</label>`;
        row.querySelector('input').addEventListener('change', (e) => { c.set(e.target.checked); this._refresh(); });
      } else if (c.type === 'slider') {
        row.innerHTML = `<div class="ex-lab"><span>${esc(c.label)}</span><b></b></div><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.get()}">`;
        const out = row.querySelector('b'), inp = row.querySelector('input'); out.textContent = c.fmt(c.get());
        inp.addEventListener('input', () => { const v = parseFloat(inp.value); c.set(v); out.textContent = c.fmt(v); this._refresh(); });
      } else if (c.type === 'buttons') {
        row.innerHTML = `<div class="ex-lab"><span>${esc(c.label ?? '')}</span></div><div class="ex-btns"></div>`;
        for (const it of c.items) { const b = document.createElement('button'); b.textContent = it.label; if (it.active?.()) b.classList.add('active');
          b.addEventListener('click', () => { if (it.onClick()) this._panel(); }); row.querySelector('.ex-btns').appendChild(b); }
      } else if (c.type === 'html') {
        const f = typeof c.html === 'function' ? c.html : () => c.html; row.innerHTML = f();
        (this._dyn ??= []).push([row, f]); if (c.live) this._live.push([row, f]);
      }
      box.appendChild(row);
    }
  }
  _refresh() { (this._dyn ?? []).forEach(([el, f]) => { if (el.isConnected) el.innerHTML = f(); }); }
}
