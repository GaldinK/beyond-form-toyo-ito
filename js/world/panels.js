// =====================================================================
// EXHIBITION PANELS — wall graphics rendered to canvas textures.
// Types: text, image, title, sign, cols, custom (draw callback)
// =====================================================================
import * as THREE from 'three';
import { IMAGES } from '../data/exhibits.js';
import { citeText } from '../data/references.js';

const t = (s) => window.I18N.t(s);
const SANS = '"Inter", "Helvetica Neue", Arial, sans-serif';
const SERIF = '"Cormorant Garamond", Georgia, serif';
const INK = '#1f2124', MUTED = '#6b6e73', ACCENT = '#3f6f8f', PAPER = '#f7f6f3';

let edgeMat = null;
// language change: repaint all panels, a few per tick so the page stays responsive
const repaints = []; let run = 0;
window.I18N.onChange(() => {
  const id = ++run, list = [...repaints];
  const step = () => { if (id !== run) return; for (const f of list.splice(0, 6)) f(); if (list.length) setTimeout(step, 0); };
  step();
});
const imageCache = new Map();
function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(src, new Promise((res) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src;
    }));
  }
  return imageCache.get(src);
}

export function wrap(ctx, text, x, y, maxW, lh, draw = true) {
  for (const para of String(text).split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { if (draw) ctx.fillText(line, x, y); y += lh; line = w; }
      else line = test;
    }
    if (draw) ctx.fillText(line, x, y); y += lh;
  }
  return y;
}

function makeCanvas(w, h, ppm) {
  const W = Math.min(2048, Math.round(w * ppm)), H = Math.round(W * h / w);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  return c;
}

// draws a styled text block; s = unit scale (px per "em"); returns by how many px it overflows
function drawText(ctx, W, H, spec, s, dark) {
  const pad = s * 2.2; let y = pad;
  const fg = dark ? '#ecebe7' : INK, mut = dark ? '#a3a6ab' : MUTED;
  ctx.textBaseline = 'top';
  // short source citation (level 1 of the referencing system): measured first,
  // drawn at the foot of the panel under a thin divider, always visible
  const cite = citeText(spec.cite);
  const cs = s * 0.78, clh = cs * 1.3;
  let citeTop = H - pad - (spec.hint ? s * 1.25 : 0);
  if (cite) {
    ctx.font = `400 ${cs}px ${SANS}`;
    const n = Math.round((wrap(ctx, cite, 0, 0, W - pad * 2, clh, false)) / clh);
    citeTop -= n * clh + s * 0.75;
  }
  if (spec.kicker) { ctx.fillStyle = dark ? '#8fb3cc' : ACCENT; ctx.font = `600 ${s * 0.78}px ${SANS}`; ctx.letterSpacing = `${s * 0.12}px`; ctx.fillText(t(spec.kicker), pad, y, W - pad * 2); ctx.letterSpacing = '0px'; y += s * 1.6; }
  if (spec.title) { ctx.fillStyle = fg; ctx.font = `500 ${s * 2.3}px ${SERIF}`; y = wrap(ctx, t(spec.title), pad, y, W - pad * 2, s * 2.5); y += s * 0.2; }
  if (spec.meta) { ctx.fillStyle = mut; ctx.font = `400 ${s * 0.8}px ${SANS}`; y = wrap(ctx, t(spec.meta), pad, y, W - pad * 2, s * 1.15); }
  ctx.fillStyle = dark ? '#55585e' : '#c9c6bf'; ctx.fillRect(pad, y + s * 0.6, s * 3, Math.max(2, s * 0.08)); y += s * 1.6;
  ctx.fillStyle = fg; ctx.font = `400 ${s}px ${SANS}`;
  for (const p of spec.body ?? []) { y = wrap(ctx, t(p), pad, y, W - pad * 2, s * 1.42); y += s * 0.55; }
  if (spec.bullets) {
    y += s * 0.3; ctx.font = `600 ${s * 0.82}px ${SANS}`; let x = pad;
    for (const b of spec.bullets.map(t)) {
      const tw = ctx.measureText(b).width + s * 1.2;
      if (x + tw > W - pad) { x = pad; y += s * 1.9; }
      ctx.strokeStyle = dark ? '#8fb3cc' : ACCENT; ctx.lineWidth = Math.max(1.5, s * 0.07);
      ctx.strokeRect(x, y, tw, s * 1.45); ctx.fillStyle = dark ? '#8fb3cc' : ACCENT; ctx.fillText(b, x + s * 0.6, y + s * 0.32);
      x += tw + s * 0.5;
    }
    y += s * 2;
  }
  if (spec.cols) {
    const cw = (W - pad * 2) / spec.cols.length; let colEnd = y;
    spec.cols.forEach((col, i) => {
      const [head, txt] = col.map(t);
      const x = pad + i * cw; let yy = y + s * 0.4;
      ctx.fillStyle = dark ? '#8fb3cc' : ACCENT; ctx.font = `600 ${s * 0.85}px ${SANS}`; ctx.fillText(head, x, yy, cw - s * 0.8); yy += s * 1.6;
      ctx.fillStyle = fg; ctx.font = `400 ${s * 0.98}px ${SANS}`; wrap(ctx, txt, x, yy, cw - s, s * 1.4);
      const ye = wrap(ctx, txt, x, yy, cw - s, s * 1.4, false); colEnd = Math.max(colEnd, ye);
      if (i) { ctx.fillStyle = dark ? '#44474c' : '#d8d5ce'; ctx.fillRect(x - s * 0.6, y, 2, (cite ? citeTop - s * 0.5 : H - pad) - y); }
    });
    y = colEnd;
  }
  if (cite) {
    ctx.fillStyle = dark ? '#4a4d52' : '#d3d0c9'; ctx.fillRect(pad, citeTop, W - pad * 2, Math.max(1, s * 0.05));
    ctx.fillStyle = dark ? '#9a9da2' : '#7b7e83'; ctx.font = `400 ${cs}px ${SANS}`;
    wrap(ctx, cite, pad, citeTop + s * 0.45, W - pad * 2, clh);
  }
  if (spec.hint) { ctx.fillStyle = mut; ctx.font = `500 ${s * 0.72}px ${SANS}`; ctx.fillText(t(spec.hint), pad, H - pad - s * 0.5, W - pad * 2); }
  return Math.round(y - citeTop);
}

/**
 * createPanel({ type, w, h, ... }) -> THREE.Mesh (front face = +z)
 */
export function createPanel(spec) {
  const w = spec.w, ppm = spec.ppm ?? 520;
  let h = spec.h;
  let img = null;
  if (spec.type === 'image') {
    img = IMAGES[spec.image];
    const imgW = w - 0.16;
    h = imgW / img.aspect + 0.16 + 0.3;  // mat + caption strip
  }
  const c = makeCanvas(w, h, ppm), ctx = c.getContext('2d');
  const W = c.width, H = c.height, s = W / w / 16 * (spec.textScale ?? 1); // ~1 em = 1/16 m
  const dark = !!spec.dark;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let shown = null;                                // loaded photograph, kept for repainting
  if (spec.type === 'custom') window.I18N.hookCanvas(ctx);
  const paint = (image = shown) => {
    shown = image; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = dark ? '#1c1d20' : PAPER; ctx.fillRect(0, 0, W, H);
    if (spec.type === 'text') {
      // Albanian runs longer than English: reduce the type size step by step until it fits
      let f = 1, over = drawText(ctx, W, H, spec, s, dark);
      while (over > 1 && window.I18N.lang !== 'en' && f > 0.72) {
        f -= 0.03; ctx.fillStyle = dark ? '#1c1d20' : PAPER; ctx.fillRect(0, 0, W, H); over = drawText(ctx, W, H, spec, s * f, dark);
      }
      mesh_.scale = f; if (over > 1) console.warn('[panel] text overlaps citation:', spec.title, over);
    }
    else if (spec.type === 'title') {
      ctx.fillStyle = dark ? '#1c1d20' : PAPER; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = ACCENT; ctx.font = `600 ${H * 0.055}px ${SANS}`; ctx.letterSpacing = `${H * 0.02}px`;
      ctx.fillText(t(spec.kicker ?? ''), W / 2, H * 0.2, W * 0.94); ctx.letterSpacing = '0px';
      ctx.fillStyle = INK; ctx.font = `300 ${H * 0.26}px ${SERIF}`; ctx.fillText(t(spec.title), W / 2, H * 0.45, W * 0.94);
      ctx.fillStyle = MUTED; ctx.font = `400 ${H * 0.065}px ${SANS}`; ctx.fillText(t(spec.subtitle ?? ''), W / 2, H * 0.68, W * 0.94);
      ctx.fillStyle = '#c9c6bf'; ctx.fillRect(W / 2 - H * 0.12, H * 0.8, H * 0.24, 3);
      ctx.fillStyle = MUTED; ctx.font = `400 ${H * 0.04}px ${SANS}`; ctx.fillText(t(spec.small ?? ''), W / 2, H * 0.88, W * 0.94);
    } else if (spec.type === 'sign') {
      ctx.fillStyle = '#2a2b2e'; ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'middle'; ctx.fillStyle = '#8fb3cc'; ctx.font = `600 ${H * 0.2}px ${SANS}`;
      ctx.fillText(t(spec.num ?? ''), H * 0.25, H * 0.33);
      ctx.fillStyle = '#f2f1ee'; ctx.font = `400 ${H * 0.2}px ${SANS}`; ctx.fillText(t(spec.text), H * 0.25, H * 0.66, W - H * (spec.arrow ? 0.95 : 0.45));
      if (spec.arrow) { ctx.font = `300 ${H * 0.5}px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(spec.arrow, W - H * 0.2, H * 0.5); }
    } else if (spec.type === 'image') {
      const m = 0.08 * W / w;
      const iw = W - m * 2, ih = iw / img.aspect;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      if (image) ctx.drawImage(image, m, m, iw, ih);
      else { ctx.fillStyle = '#d9d6cf'; ctx.fillRect(m, m, iw, ih); ctx.fillStyle = MUTED; ctx.font = `${W * 0.03}px ${SANS}`; ctx.fillText('IMAGE PLACEHOLDER — ' + img.src, m * 2, m * 2 + ih / 2); }
      ctx.textBaseline = 'top';
      const cs = (0.3 * W / w);
      const cap = t(img.caption);
      let fs = cs * 0.3; ctx.font = `500 ${fs}px ${SANS}`;
      const fit = (W - m * 2) / ctx.measureText(cap).width; if (fit < 1) { fs *= Math.max(0.55, fit); ctx.font = `500 ${fs}px ${SANS}`; }
      ctx.fillStyle = INK; ctx.fillText(cap, m, m + ih + cs * 0.15, W - m * 2);
      ctx.fillStyle = MUTED; ctx.font = `400 ${cs * 0.24}px ${SANS}`;
      const cred = t(img.credit), cf = (W - m * 2) / ctx.measureText(cred).width;
      if (cf < 1) ctx.font = `400 ${cs * 0.24 * cf}px ${SANS}`;
      ctx.fillText(cred, m, m + ih + cs * 0.55, W - m * 2);
    } else if (spec.type === 'custom') {
      spec.draw(ctx, W, H, s);
    }
    tex.needsUpdate = true;
  };
  const mesh_ = { scale: 1 };                      // type-size factor used by the last repaint
  paint(null);
  if (img) loadImage(img.src).then(paint);
  repaints.push(() => paint());

  const face = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: spec.glow ?? 0.3, roughness: 0.9 });
  edgeMat ??= new THREE.MeshStandardMaterial({ color: 0x2c2d30, roughness: 0.6 });
  const depth = spec.depth ?? 0.04;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), [edgeMat, edgeMat, edgeMat, edgeMat, face, edgeMat]);
  mesh.userData.size = { w, h };
  mesh.userData.repaint = () => paint(); mesh.userData.fit = mesh_;
  mesh.userData.canvasPanel = { ctx, W, H, s, tex };
  return mesh;
}

// place a panel: plan position (x,z), facing yaw, centre height y
export function place(mesh, x, z, yaw, y = 1.6) {
  const off = 0.02 + 0.02; // stand off the wall
  mesh.position.set(x + Math.sin(yaw) * off, y, z + Math.cos(yaw) * off);
  mesh.rotation.y = yaw;
  return mesh;
}
