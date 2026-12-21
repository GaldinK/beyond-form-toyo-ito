// =====================================================================
// MUSEUM — the architectural composition of BEYOND FORM.
// A loop of rooms around an open courtyard:
// Atrium → 01 Origins of Form → 02 Structure & Transparency → glass bridge
// → 03 Geometry → 04A Tower of Winds → 04B Tama → Final Reflection → Atrium
// =====================================================================
import * as THREE from 'three';
import { Builder, circlePoly, rectPoly, stadiumPoly, pointInPoly, faceYaw } from './builder.js';
import { createMaterials, glowTexture } from './materials.js';
import { createPanel, place, wrap } from './panels.js';
import { latticeTube, merge, barGeo, beamGeo } from './geom.js';
import { buildCity } from './city.js';
import { SendaiModel } from './sendai.js';
import { Pavilion } from './serpentine.js';
import { WindTower } from './winds.js';
import { WALL, TIMELINE, CONCEPT_LINKS, REFLECTION } from '../data/exhibits.js';
import { buildModel } from '../explorer/models.js';
import { citeText, CURATORIAL } from '../data/references.js';

export const ROOMS = {
  atrium: { name: 'Entrance Atrium', short: 'Atrium', spawn: [0, 9.5, 0] },
  c1: { name: 'Passage to Gallery 01', short: '', parent: 'g1' },
  g1: { name: 'Gallery 01 — The Origins of Form', short: '01 Origins of Form', spawn: [-28.5, 0, Math.PI / 2] },
  c2: { name: 'Passage to Gallery 02', short: '', parent: 'g2' },
  g2: { name: 'Gallery 02 — Structure and Transparency', short: '02 Structure & Transparency', spawn: [-32, -30, 0] },
  c3: { name: 'Glass Bridge', short: 'Glass Bridge', parent: 'g3' },
  g3: { name: 'Gallery 03 — Geometry and Experimentation', short: '03 Geometry & Experimentation', spawn: [13.5, -44, -Math.PI / 2] },
  c4: { name: 'Passage to Gallery 04', short: '', parent: 'g4a' },
  g4a: { name: 'Gallery 04 · Zone A — Tower of Winds', short: '04A Tower of Winds', spawn: [20, -27, 0] },
  c5: { name: 'Gallery 04 — Transition', short: '', parent: 'g4b' },
  g4b: { name: 'Gallery 04 · Zone B — Tama Art University Library', short: '04B Tama Library', spawn: [20, -13.4, Math.PI] },
  c6: { name: 'Passage to Final Reflection', short: '', parent: 'refl' },
  refl: { name: 'Final Reflection Space', short: '05 Final Reflection', spawn: [24, 8, Math.PI] },
  c7: { name: 'Return to the Atrium', short: '', parent: 'atrium' },
};

export function buildMuseum(scene) {
  const mats = createMaterials();
  const B = new Builder(scene, mats);
  const interactables = [];
  const dynamic = [];        // objects with update(dt, t)
  const glowTex = glowTexture();
  const canvasTex = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); };
  // scallop: the classic parabolic light pattern a spot draws on a wall (bright arc fading downward)
  const scallopTex = canvasTex(128, 256, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, w * 0.62);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.scale(1, 2.0); g.fillStyle = grd; g.fillRect(0, 0, w, h / 2); g.restore();
    const lin = g.createLinearGradient(0, 0, 0, h); lin.addColorStop(0, 'rgba(0,0,0,1)'); lin.addColorStop(0.12, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = lin; g.fillRect(0, 0, w, h);
  });
  // beam: brightest at the lamp, fading along the cone (texture v runs top→bottom)
  const beamTex = canvasTex(4, 128, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(0.6, 'rgba(255,255,255,0.35)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); });
  // wall-washer: even across the width, strongest at the top, soft side edges
  const washerTex = canvasTex(128, 128, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(0.35, 'rgba(255,255,255,0.6)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(0.08, 'rgba(0,0,0,0)'); s.addColorStop(0.92, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  // everything the Day/Night + lighting manager needs to drive
  const lit = { points: [], artWashes: [], dayWashes: [], skyDiscs: [], cones: [] };

  // -------------------------------------------------- helpers
  const panelY = (m) => Math.max(1.6, m.userData.size.h / 2 + 0.5);
  const reg = (mesh, info) => { mesh.userData.interact = info; interactables.push(mesh); return mesh; };
  let railQueue = null;      // when set, wall panels are lit from a ceiling track instead of wall arms
  function wallPanel(spec, x, z, yaw, info, y) {
    const m = createPanel(spec); place(m, x, z, yaw, y ?? panelY(m)); scene.add(m);
    const h = m.userData.size.h, top = m.position.y + h / 2;
    // scalloped light on the wall: bright above the work, fading down past it
    wash(m.position.x, top - h * 0.35, m.position.z, yaw, spec.w * 2.0, h * 2.3, spec.dark ? 0.07 : 0.11, false, 0xfff1dc, 'art', scallopTex);
    if (railQueue && !spec.noFixture) railQueue.push({ x: m.position.x, y: m.position.y, z: m.position.z, yaw, w: spec.w, h });
    else if (!spec.noFixture) artFixture(m.position.x, m.position.z, top, yaw, spec.w, m.position.y);
    if (info) reg(m, info);
    return m;
  }
  // wall-mounted adjustable spotlight(s) above an exhibit: arm + tilted head + emissive lens + visible beam
  function artFixture(x, z, top, yaw, w, cy) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw), tx = Math.cos(yaw), tz = -Math.sin(yaw);
    const n = w > 2.2 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? 0 : (i - 0.5) * w * 0.5;
      const bx = x + tx * off, bz = z + tz * off, y = top + 0.45;
      const head = new THREE.Vector3(bx + nx * 0.62, y, bz + nz * 0.62);
      B.addGeo('darkMetal', beamGeo(new THREE.Vector3(bx + nx * 0.02, y + 0.06, bz + nz * 0.02), head.clone().setY(y + 0.06), 0.03, 0.03));
      spotHead(head, new THREE.Vector3(bx, cy ?? top - 0.6, bz), 0.2);
    }
  }
  // an adjustable spot head aimed at a target, with lens and a faint visible beam (cone)
  function spotHead(head, target, beamR = 0.25, beam = true) {
    const aim = target.clone().sub(head).normalize();
    B.addGeo('darkMetal', barGeo(head.clone().addScaledVector(aim, -0.1), head.clone().addScaledVector(aim, 0.1), 0.055, 12));
    B.addGeo('darkMetal', barGeo(head.clone().addScaledVector(aim, -0.12), head.clone().addScaledVector(aim, -0.1), 0.035, 8));
    const lens = new THREE.CircleGeometry(0.048, 14); lens.lookAt(aim); lens.translate(...head.clone().addScaledVector(aim, 0.102).toArray()); B.addGeo('lens', lens);
    if (beam) cone(head.clone().addScaledVector(aim, 0.1), target, beamR);
  }
  // light beam: an additive open cone fading from the lamp toward the lit surface
  function cone(a, b, r1, op = 0.022) {
    const L = a.distanceTo(b);
    const g = new THREE.CylinderGeometry(0.045, r1, L, 20, 1, true); g.translate(0, -L / 2, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: beamTex, color: 0xfff1da, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.copy(a); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
    m.renderOrder = 3; scene.add(m); lit.cones.push({ mesh: m, base: op }); return m;
  }
  // ceiling track: rail (suspended from the ceiling) + one aimed head per queued panel
  function flushRails(railY, ceilY, off = 1.2) {
    const groups = new Map();
    for (const p of railQueue ?? []) {
      const nx = Math.sin(p.yaw), nz = Math.cos(p.yaw), tx = Math.cos(p.yaw), tz = -Math.sin(p.yaw);
      const key = `${p.yaw.toFixed(2)}|${(p.x * nx + p.z * nz).toFixed(1)}`;
      if (!groups.has(key)) groups.set(key, { nx, nz, tx, tz, list: [] });
      groups.get(key).list.push(p);
    }
    for (const gr of groups.values()) {
      const ts = gr.list.map(p => p.x * gr.tx + p.z * gr.tz), t0 = Math.min(...ts) - 1.2, t1 = Math.max(...ts) + 1.2;
      const p0 = gr.list[0], d = p0.x * gr.nx + p0.z * gr.nz + off;
      const at = (t) => new THREE.Vector3(gr.tx * t + gr.nx * d, railY, gr.tz * t + gr.nz * d);
      B.addGeo('darkMetal', beamGeo(at(t0), at(t1), 0.05, 0.045));
      for (let t = t0 + 0.3; t <= t1; t += Math.max(2.5, (t1 - t0) / 3)) B.addGeo('darkMetal', barGeo(at(t).setY(railY), at(t).setY(ceilY), 0.008, 4));
      for (const p of gr.list) {
        const n = p.w > 2.3 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const o = n === 1 ? 0 : (i - 0.5) * p.w * 0.5, t = p.x * gr.tx + p.z * gr.tz + o;
          const head = at(t).add(new THREE.Vector3(0, -0.16, 0));
          B.addGeo('darkMetal', barGeo(at(t), head, 0.012, 4));
          spotHead(head, new THREE.Vector3(p.x + gr.tx * o, p.y + p.h * 0.1, p.z + gr.tz * o), Math.max(0.35, p.h * 0.45 / n + 0.1));
        }
      }
    }
    railQueue = null;
  }
  // linear wall-washer: fixture near the ceiling + a soft vertical gradient on the wall
  function wallWasher(x0, z0, x1, z1, yaw, y, h) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw), L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const a = new THREE.Vector3(x0 + nx * 0.55, y, z0 + nz * 0.55), b = new THREE.Vector3(x1 + nx * 0.55, y, z1 + nz * 0.55);
    B.addGeo('darkMetal', beamGeo(a, b, 0.14, 0.09));
    const lensStrip = new THREE.PlaneGeometry(L - 0.1, 0.06); lensStrip.rotateX(Math.PI / 2); lensStrip.rotateY(yaw); lensStrip.translate((a.x + b.x) / 2, y - 0.047, (a.z + b.z) / 2); B.addGeo('led', lensStrip);
    wash(cx + nx * 0.04, y - h / 2, cz + nz * 0.04, yaw, L, h, 0.12, false, 0xfff4e4, 'art', washerTex);
  }
  // single ceiling-hung accent spot: stem from the ceiling + aimed head + beam
  function trackSpot(head, target, r = 0.5, ceilY = head.y + 0.7) {
    B.addGeo('darkMetal', barGeo(head.clone().setY(ceilY), head, 0.012, 4));
    B.addGeo('darkMetal', barGeo(head.clone().setY(ceilY - 0.02), head.clone().setY(ceilY), 0.06, 10));
    spotHead(head, target, r);
  }
  // recessed linear LED line in a ceiling
  function ledLine(x0, z0, x1, z1, y, w = 0.07) { B.addGeo('led', beamGeo(new THREE.Vector3(x0, y - 0.012, z0), new THREE.Vector3(x1, y - 0.012, z1), w, 0.02)); }
  // recessed ceiling downlights (merged emissive discs)
  function downlights(pts, y, r = 0.09) {
    for (const [x, z] of pts) { const g = new THREE.CircleGeometry(r, 14); g.rotateX(Math.PI / 2); g.translate(x, y - 0.012, z); B.addGeo('lens', g);
      const ring = new THREE.RingGeometry(r, r + 0.03, 14); ring.rotateX(Math.PI / 2); ring.translate(x, y - 0.01, z); B.addGeo('darkMetal', ring); }
  }
  const grid = (xs, zs) => xs.flatMap(x => zs.map(z => [x, z]));
  const ringPts = (cx, cz, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i / n * Math.PI * 2), cz + r * Math.sin(a0 + i / n * Math.PI * 2)]);
  // indirect cove: a thin emissive ring hidden in the ceiling edge
  function cove(cx, cz, r0, r1, y) { const g = new THREE.RingGeometry(r0, r1, 64); g.rotateX(Math.PI / 2); g.translate(cx, y - 0.015, cz); B.addGeo('led', g); }
  // panel on the inside of a circular wall
  function circPanel(spec, cx, cz, r, aDeg, info, y) {
    const a = aDeg * Math.PI / 180, rin = r - 0.15;
    const rp = rin - (spec.w / 2) ** 2 / (2 * rin) - 0.04;
    return wallPanel(spec, cx + rp * Math.cos(a), cz + rp * Math.sin(a), faceYaw(-Math.cos(a), -Math.sin(a)), info, y);
  }
  // soft wall-wash / light pool (additive gradient) — cheap "spotlight" effect
  function wash(x, y, z, yaw, w, h, opacity, horizontal = false, color = 0xfff3e0, kind = 'art', tex = glowTex) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
    if (horizontal) { m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); }
    else { m.rotation.y = yaw; m.position.set(x - Math.sin(yaw) * 0.01, y, z - Math.cos(yaw) * 0.01); }
    m.renderOrder = 2; scene.add(m);
    (kind === 'day' ? lit.dayWashes : lit.artWashes).push({ mesh: m, base: opacity });
    return m;
  }
  const skyDisc = (geo) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff })); lit.skyDiscs.push(m.material); return m; };
  // freestanding straight wall: centre, facing yaw, length; returns frame helpers
  function freeWall(cx, cz, yaw, L, h, t = 0.3, key = 'wall') {
    const tx = Math.cos(yaw), tz = -Math.sin(yaw), nx = Math.sin(yaw), nz = Math.cos(yaw);
    B.wallLine(cx - tx * L / 2, cz - tz * L / 2, cx + tx * L / 2, cz + tz * L / 2, { h, t, key });
    return { at: (off, side = 1) => [cx + tx * off + nx * (t / 2) * side, cz + tz * off + nz * (t / 2) * side], yaw, back: yaw + Math.PI };
  }
  function bench(x, z, yaw, L = 2.4) {
    const g = new THREE.BoxGeometry(L, 0.08, 0.5); g.translate(0, 0.44, 0);
    const l1 = new THREE.BoxGeometry(0.08, 0.4, 0.44); l1.translate(-L / 2 + 0.25, 0.2, 0);
    const l2 = l1.clone(); l2.translate(L - 0.5, 0, 0);
    const m = new THREE.Mesh(merge([g, l1, l2]), mats.wood); m.position.set(x, 0, z); m.rotation.y = yaw; scene.add(m);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    B.segments.push({ x1: x - c * L / 2, z1: z + s * L / 2, x2: x + c * L / 2, z2: z - s * L / 2, t: 0.5 });
  }
  function plinth(x, z, w, d, h) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.plinth); m.position.set(x, h / 2, z); scene.add(m);
    B.addRect(x - w / 2, z - d / 2, x + w / 2, z + d / 2); return m;
  }
  // MODEL STAND: plinth + vitrine + miniature of the explorer model + label + dedicated accent light.
  // "PRESS E TO EXPLORE" opens the same model in the Model Explorer.
  const stands = [];
  function modelStand(key, x, z, yaw, caption, W = 1.3, ceil = 4.8, ctx = {}) {
    const PH = 0.95; plinth(x, z, W, W, PH);
    const m = buildModel(key, ctx);
    const box = new THREE.Box3().setFromObject(m.group), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const s = Math.min(W * 0.8 / Math.max(size.x, size.z), 0.78 / size.y);
    const holder = new THREE.Group(); holder.position.set(x, PH + 0.01, z); holder.rotation.y = yaw; scene.add(holder);
    m.group.scale.setScalar(s); m.group.position.set(-c.x * s, -box.min.y * s, -c.z * s); holder.add(m.group);
    m.group.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    if (key === 'tower') m.update(0, 0);
    dynamic.push({ update: (dt, t) => m.update(dt, t) });
    const vh = size.y * s + 0.16;
    const v = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, vh, W - 0.06), mats.glass); v.position.set(x, PH + vh / 2, z); scene.add(v);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.02, W - 0.04), mats.darkMetal); cap.position.set(x, PH + vh, z); scene.add(cap);
    // label plate on the plinth front
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    const plate = createPanel({ type: 'custom', w: W * 0.86, h: 0.36, ppm: 700, glow: 0.55, draw: (ctx, Wc, Hc) => {
      ctx.fillStyle = '#1c1d20'; ctx.fillRect(0, 0, Wc, Hc); ctx.textBaseline = 'top';
      ctx.fillStyle = '#8fb3cc'; ctx.font = `600 ${Hc * 0.13}px Inter, Arial`; ctx.fillText('CONCEPTUAL MODEL', Wc * 0.06, Hc * 0.12);
      ctx.fillStyle = '#fff'; ctx.font = `500 ${Hc * 0.2}px "Cormorant Garamond", Georgia, serif`; ctx.fillText(caption, Wc * 0.06, Hc * 0.32);
      ctx.fillStyle = '#e9c27a'; ctx.font = `600 ${Hc * 0.12}px Inter, Arial`; ctx.fillText('PRESS E TO EXPLORE', Wc * 0.06, Hc * 0.68);
    } });
    plate.position.set(x + nx * (W / 2 + 0.005), PH * 0.62, z + nz * (W / 2 + 0.005)); plate.rotation.y = yaw; scene.add(plate);
    const info = { label: caption, explore: key };
    reg(v, info); reg(plate, info);
    // accent lighting: a focused spotlight from a ceiling track head + a soft pool on the plinth
    const hy = Math.min(ceil - 0.6, 4.2), hp = new THREE.Vector3(x + nx * 0.9, hy, z + nz * 0.9);
    const spot = new THREE.SpotLight(0xfff3e2, 9, 8, 0.32, 0.55, 1.4); spot.position.copy(hp); spot.target.position.set(x, PH + 0.3, z);
    scene.add(spot, spot.target); lit.points.push({ light: spot, base: 9, color: new THREE.Color(0xfff3e2) });
    wash(x, PH + 0.012, z, 0, W * 1.6, W * 1.6, 0.16, true, 0xfff3e0, 'art');
    wash(x, 0.014, z, 0, W * 2.6, W * 2.6, 0.1, true, 0xfff3e0, 'art');
    trackSpot(hp, new THREE.Vector3(x, PH + 0.3, z), 0.75, ceil);
    stands.push({ key, x, z });
    return m;
  }
  function console_(x, z, yaw, info, label) {   // interactive control console
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.45), mats.charcoal); body.position.y = 0.475; g.add(body);
    const top = createPanel({ type: 'custom', w: 0.9, h: 0.5, ppm: 700, glow: 0.8, draw: (ctx, W, H) => {
      ctx.fillStyle = '#1c1d20'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#8fb3cc'; ctx.font = `600 ${H * 0.13}px Inter, Arial`; ctx.fillText('INTERACTIVE', W * 0.07, H * 0.25);
      ctx.fillStyle = '#fff'; ctx.font = `400 ${H * 0.15}px Inter, Arial`; ctx.fillText(label, W * 0.07, H * 0.5);
      ctx.fillStyle = '#c9ccd1'; ctx.font = `500 ${H * 0.12}px Inter, Arial`; ctx.fillText('Press E / click to operate', W * 0.07, H * 0.78);
    } });
    top.position.set(0, 1.0, 0.02); top.rotation.x = -0.6; g.add(top);
    B.circles.push({ x, z, r: 0.42 });
    reg(body, info); reg(top, info);
    return g;
  }
  const sign = (spec, x, z, yaw, y = 2.25) => { const m = createPanel({ type: 'sign', w: spec.w ?? 1.6, h: 0.42, ppm: 600, glow: 0.7, ...spec }); place(m, x, z, yaw, y); scene.add(m); return m; };
  const light = (x, y, z, color, intensity, dist, decay = 1.6) => { const l = new THREE.PointLight(color, intensity, dist, decay); l.position.set(x, y, z); scene.add(l); lit.points.push({ light: l, base: intensity, color: new THREE.Color(color) }); return l; };
  function skylight(x, z, r, y) {                // shaft + pool of daylight
    B.overhead.push({ kind: 'skyC', x, z, r });
    const g = new THREE.CylinderGeometry(r, r, 0.8, 32, 1, true); g.translate(x, y + 0.4, z); B.addGeo('ceiling', g);
    const d = skyDisc(new THREE.CircleGeometry(r, 32)); d.rotation.x = Math.PI / 2; d.position.set(x, y + 0.78, z); scene.add(d);
    wash(x + 0.3, 0.015, z - 0.2, 0, r * 4.2, r * 4.2, 0.16, true, 0xfff3e0, 'day');
  }

  // ================================================== GROUND, SKY, LANDSCAPE
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mats.paving);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true; scene.add(ground);
  const skyGeo = new THREE.SphereGeometry(340, 32, 16);
  const skyDay = [], skyNight = []; const pa = skyGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const y = Math.max(0, pa.getY(i) / 340);
    const d = new THREE.Color().lerpColors(new THREE.Color(0xe9ecee), new THREE.Color(0x9fb8cc), y ** 0.6); skyDay.push(d.r, d.g, d.b);
    const n = new THREE.Color().lerpColors(new THREE.Color(0x232a3d), new THREE.Color(0x04070e), y ** 0.45); skyNight.push(n.r, n.g, n.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(skyDay.slice(), 3));
  scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
  lit.sky = { attr: skyGeo.attributes.color, day: skyDay, night: skyNight };
  // ================================================== URBAN SKYLINE (outside the walls)
  const city = buildCity(scene);
  // courtyard garden (seen through glass, not walkable)
  const court = new THREE.Mesh(new THREE.PlaneGeometry(23, 13), mats.grass); court.rotation.x = -Math.PI / 2; court.position.set(-10, 0.006, -20); scene.add(court);
  const gravel = new THREE.Mesh(new THREE.PlaneGeometry(25, 15), mats.gravel); gravel.rotation.x = -Math.PI / 2; gravel.position.set(-10, 0.003, -20); scene.add(gravel);
  const treeG = [], leafG = [];
  const tree = (x, z, s = 1) => {
    const t = new THREE.CylinderGeometry(0.08 * s, 0.14 * s, 3.2 * s, 6); t.translate(x, 1.6 * s, z); treeG.push(t);
    for (let k = 0; k < 3; k++) { const l = new THREE.IcosahedronGeometry((1.1 + k * 0.25) * s, 1); l.translate(x + (k - 1) * 0.5 * s, (3.2 + k * 0.5) * s, z + ((k * 7) % 3 - 1) * 0.4 * s); leafG.push(l); }
  };
  [[-17, -22, 1.2], [-9.5, -17.5, 1], [-4, -23.5, 1.1], [-14, -15.6, 0.8], [-1, -16.5, 0.85], [-20, -16, 0.9],
   [-9, 21, 1.3], [9, 23, 1.2], [15, 17.5, 1], [-16, 16, 1.1], [-26, 12, 1.2], [3, 30, 1.4], [40, -20, 1.5], [42, -6, 1.3], [-46, -30, 1.4], [-30, -62, 1.5], [10, -62, 1.4], [38, 12, 1.2]]
    .forEach(([x, z, s]) => tree(x, z, s));
  scene.add(new THREE.Mesh(merge(treeG), mats.trunk), new THREE.Mesh(merge(leafG), mats.leaves));

  // ================================================== ATRIUM (circle r=12, h=8)
  const AH = 8;
  B.wallArc(0, 0, 12, -60, 65, { h: AH, gaps: [{ a: 28.4, w: 3.6 }] });
  B.wallArc(0, 0, 12, 65, 115, { h: AH, key: 'glass', mullions: true, step: 2.0 });
  B.wallArc(0, 0, 12, 115, 225, { h: AH, gaps: [{ a: 180, w: 3.6 }] });
  B.wallArc(0, 0, 12, 225, 300, { h: AH, key: 'glass', mullions: true, step: 2.0 });
  B.region('atrium', circlePoly(0, 0, 12));
  B.slab('ceiling', circlePoly(0, 0, 12.3, 64), AH, 0.4, [circlePoly(0, 0, 3.5, 48)]);
  B.overhead.push({ kind: 'skyC', x: 0, z: 0, r: 3.5 }, { kind: 'skyC', x: 24, z: 13, r: 1.8 });
  { const g = new THREE.CylinderGeometry(3.5, 3.5, 1.6, 48, 1, true); g.translate(0, AH + 0.8, 0); B.addGeo('ceiling', g); }
  // entrance canopy outside
  B.box('concrete', 0, 4.2, 15, 9, 0.3, 6);
  // central lattice column of light (original installation)
  const col = new THREE.Mesh(latticeTube({ x: 0, z: 0 }, { x: 0, z: 0 }, 0.12, AH + 1.2, 1.9, 2.6, 22, 2.3, 0.035), mats.white);
  scene.add(col);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.12, 48), mats.charcoal); basin.position.y = 0.06; scene.add(basin);
  B.addCircle(0, 0, 2.5);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, AH, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.012, side: THREE.FrontSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  shaft.position.set(0, AH / 2, 0); scene.add(shaft); lit.shaft = shaft;
  wash(2.2, 0.016, -1.6, 0, 9, 9, 0.22, true, 0xfff3e0, 'day');
  downlights(ringPts(0, 0, 9.6, 18, 0.17), AH);
  cove(0, 0, 3.5, 3.62, AH);
  // freestanding walls flanking the view: introduction (west) and title (east)
  const iw = freeWall(-6.2, -4.9, faceYaw(6.2, 13.9), 7.6, 4.2);
  const tw = freeWall(6.2, -4.9, faceYaw(-6.2, 13.9), 7.6, 4.2);
  wallPanel({ type: 'text', w: 1.7, h: 2.2, ...WALL.howto, textScale: 0.86 }, ...iw.at(-2.75), iw.yaw, { label: 'Read: Introduction', id: 'intro' });
  wallPanel({ type: 'text', w: 2.1, h: 2.2, ...WALL.intro, hint: 'Press E for the full introduction' }, ...iw.at(-0.45), iw.yaw, { label: 'Read: Introduction to Toyo Ito', id: 'intro' });
  wallPanel({ type: 'image', w: 1.4, image: 'ito' }, ...iw.at(1.85), iw.yaw, { label: 'Read: Introduction to Toyo Ito', id: 'intro' });
  wallPanel({ type: 'title', w: 6.2, h: 3.0, noFixture: false, kicker: 'A VIRTUAL ARCHITECTURAL EXHIBITION', title: 'BEYOND FORM', subtitle: 'An Architectural Journey Through the Work of Toyo Ito', small: 'Form · Space · Technology and Nature   —   1976 – 2007' }, ...tw.at(0), tw.yaw, { label: 'Read: About the exhibition', id: 'intro' }, 2.2);
  // directional signage
  { const a = 197 * Math.PI / 180, r = 11.75; sign({ num: '01  →  START', text: 'The Origins of Form', arrow: '←', w: 1.9 }, r * Math.cos(a), r * Math.sin(a), faceYaw(-Math.cos(a), -Math.sin(a))); }
  { const a = 12 * Math.PI / 180, r = 11.75; sign({ num: '05', text: 'Final Reflection · end of route', arrow: '→', w: 2.1 }, r * Math.cos(a), r * Math.sin(a), faceYaw(-Math.cos(a), -Math.sin(a))); }
  bench(-4.5, -9.6, 0.5); bench(4.5, -9.6, -0.5);

  // ================================================== C1  atrium → G1
  B.corridor('c1', -12, 0, -25, 0, { ext: 0.25 });

  // ================================================== GALLERY 01 (stadium, h=4.8)
  const G1H = 4.8;
  B.wallLine(-39, -10, -39, 2, { h: G1H });
  B.wallLine(-25, -10, -25, 2, { h: G1H, gaps: [{ at: 10, w: 3.6 }] });
  // two small framed openings (sill 0.9 m) in the north curve: one to the open land, one to the courtyard
  B.wallArc(-32, -10, 7, 180, 360, { h: G1H, gaps: [{ a: 270, w: 3.6 }, { a: 212, w: 1.5, sill: 0.9, dh: 2.7 }, { a: 328, w: 1.5, sill: 0.9, dh: 2.7 }] });
  B.wallArc(-32, 2, 7, 0, 180, { h: G1H });
  B.region('g1', stadiumPoly(-32, -10, 2, 7));
  const g1Sky = [[-35.5, -7], [-28.5, -7], [-32, -2.6], [-32, 7.6]];
  B.slab('ceiling', stadiumPoly(-32, -10, 2, 7.3, 32), G1H, 0.3, g1Sky.map(([x, z]) => circlePoly(x, z, 0.7, 24)));
  g1Sky.forEach(([x, z]) => skylight(x, z, 0.7, G1H));
  // curved partition: a walk through a white curved enclosure (spatial study)
  B.wallArc(-32, 2, 4.2, 25, 155, { h: 3.2, t: 0.25 });
  wallPanel({ type: 'text', w: 1.5, h: 1.25, kicker: 'SPATIAL STUDY', title: 'Curve and Light', body: ['Walk the curved white passage behind this wall: enclosure, privacy and light at the ends — a spatial reading of White U.'], cite: [CURATORIAL, 'stott2013'], textScale: 0.8 }, -32, 6.03, Math.PI, null, 1.55);
  // White U wall (west, faces east) — both long walls lit from ceiling tracks
  railQueue = [];
  wallPanel({ type: 'text', w: 1.6, h: 2.1, ...WALL.whiteU, hint: 'Press E for plan, analysis and sources' }, -38.85, -8.6, Math.PI / 2, { label: 'Read: White U (1976)', id: 'whiteU' });
  wallPanel({ type: 'image', w: 1.3, image: 'whiteU' }, -38.85, -6.4, Math.PI / 2, { label: 'View: White U', id: 'whiteU' });
  wallPanel({ type: 'image', w: 2.0, image: 'whiteUv' }, -38.85, -3.9, Math.PI / 2, { label: 'View: White U', id: 'whiteU' });
  wallPanel({ type: 'image', w: 1.6, image: 'whiteUp' }, -38.85, -1.0, Math.PI / 2, { label: 'View: White U plan', id: 'whiteU' });
  wallPanel({ type: 'text', w: 1.3, h: 1.6, ...WALL.whiteUAn, textScale: 0.8 }, -38.85, 1.0, Math.PI / 2, { label: 'Read: White U — analysis', id: 'whiteU' });
  // Silver Hut wall (east, faces west)
  wallPanel({ type: 'text', w: 1.6, h: 2.1, ...WALL.silverHut, hint: 'Press E for structure, analysis and sources' }, -25.15, -8.9, -Math.PI / 2, { label: 'Read: Silver Hut (1984)', id: 'silverHut' });
  wallPanel({ type: 'image', w: 2.0, image: 'silver' }, -25.15, -6.6, -Math.PI / 2, { label: 'View: Silver Hut', id: 'silverHut' });
  wallPanel({ type: 'image', w: 2.0, image: 'silverIn' }, -25.15, -4.0, -Math.PI / 2, { label: 'View: Silver Hut', id: 'silverHut' });
  flushRails(G1H - 0.55, G1H, 1.3);
  ledLine(-34.2, -10.5, -34.2, 1.8, G1H); ledLine(-29.8, -10.5, -29.8, 1.8, G1H);
  // comparison screen
  B.wallLine(-34.4, -12.8, -29.6, -12.8, { h: 3.0, t: 0.25 });
  wallPanel({ type: 'text', w: 3.8, h: 1.7, ...WALL.compare01, textScale: 0.95 }, -32, -12.675, 0, { label: 'Read: Comparison 1976 → 1984', id: 'compare01' });
  wallPanel({ type: 'text', w: 3.8, h: 1.6, ...WALL.silverLayers, textScale: 0.95 }, -32, -12.925, Math.PI, { label: 'Read: Silver Hut — structural layers', id: 'silverHut' });
  sign({ num: '01', text: 'The Origins of Form', w: 1.8 }, -25.35, 2.6 + 0.0, -Math.PI / 2, 2.6);
  // interactive model stands
  modelStand('whiteU', -34.0, -2.4, 0, 'White U · 1976', 1.4, G1H);
  modelStand('silverHut', -30.0, -2.4, 0, 'Silver Hut · 1984', 1.4, G1H);
  light(-32, 4.2, -4, 0xffe9d0, 22, 18);
  light(-32, 4.0, 5, 0xffe9d0, 8, 9);
  downlights(grid([-36.6, -27.4], [-11, -7.5, -4, -0.5, 3]), G1H);

  // ================================================== C2  G1 → G2
  B.corridor('c2', -32, -16.9, -32, -28, { ext: 0.25 });

  // ================================================== GALLERY 02 (30×26, h=10)
  const G2H = 10;
  B.wallLine(-36, -28, -28, -28, { h: G2H, gaps: [{ at: 4, w: 3.6 }] });
  B.wallLine(-28, -28, -6, -28, { h: G2H, key: 'glass', mullions: 2.2 });
  // high clerestory glazing above the exhibition walls (south + west): sky and skyline over the photographs
  B.wallLine(-36, -54, -6, -54, { h: G2H, gaps: [{ at: 15, w: 26, sill: 5.2, dh: 9.3 }] });
  B.wallLine(-36, -54, -36, -28, { h: G2H, gaps: [{ at: 13, w: 21, sill: 5.2, dh: 9.3 }] });
  B.wallLine(-6, -54, -6, -28, { h: G2H, gaps: [{ at: 10, w: 3.6 }] });
  B.region('g2', rectPoly(-36, -54, -6, -28));
  const slots = [[-50.6, -49.6], [-41.5, -40.5], [-32.6, -31.6]];
  B.slab('ceiling', rectPoly(-36.15, -54.15, -5.85, -27.85), G2H, 0.4, slots.map(([a, b]) => rectPoly(-33, a, -9, b)));
  slots.forEach(([a, b]) => {
    B.overhead.push({ kind: 'skyR', x0: -33, z0: a, x1: -9, z1: b });
    const d = skyDisc(new THREE.PlaneGeometry(24, b - a)); d.rotation.x = Math.PI / 2; d.position.set(-21, G2H + 0.38, (a + b) / 2); scene.add(d);
    wash(-21, 0.015, (a + b) / 2 + 0.6, 0, 26, 4.5, 0.12, true, 0xeef4ff, 'day');
  });
  downlights(grid([-33, -27, -15, -9], [-46, -36.5]), G2H);
  // recessed linear LED lines between the skylight slots
  for (const z of [-45, -36]) ledLine(-33, z, -9, z, G2H, 0.09);
  const sendai = new SendaiModel(scene, B, mats, -21, -41); dynamic.push(sendai);
  console_(-21, -34.6, 0, { label: 'Operate: Plates · Tubes · Skin', control: 'sendai' }, 'Plates · Tubes · Skin');
  railQueue = [];   // photograph wall: ceiling-hung track with one aimed head per work
  wallPanel({ type: 'text', w: 2.0, h: 2.3, ...WALL.sendai, hint: 'Press E for analysis and sources' }, -30, -53.85, 0, { label: 'Read: Sendai Mediatheque (2001)', id: 'sendai' });
  wallPanel({ type: 'image', w: 2.6, image: 'sendaiE' }, -26.2, -53.85, 0, { label: 'View: Sendai Mediatheque', id: 'sendai' });
  wallPanel({ type: 'image', w: 2.6, image: 'sendaiI' }, -22.6, -53.85, 0, { label: 'View: Sendai Mediatheque', id: 'sendai' });
  wallPanel({ type: 'image', w: 2.0, image: 'sendaiS' }, -18.8, -53.85, 0, { label: 'View: structural diagram', id: 'sendai' });
  wallPanel({ type: 'text', w: 3.0, h: 1.7, ...WALL.sendaiElems }, -14.6, -53.85, 0, { label: 'Read: Plates · Tubes · Skin', id: 'sendai' });
  flushRails(5.0, G2H, 1.5);
  wallWasher(-35.85, -52.5, -35.85, -29.5, Math.PI / 2, 4.95, 4.6);
  modelStand('sendai', -30.5, -47.5, 0, 'Sendai Mediatheque · 2001', 1.4, G2H);
  // east wall: project data and a reading of the structure
  railQueue = [];
  wallPanel({ type: 'text', w: 2.0, h: 2.1, ...WALL.sendaiFacts, textScale: 0.85 }, -6.15, -50.0, -Math.PI / 2, { label: 'Read: Sendai — project data', id: 'sendai' });
  wallPanel({ type: 'text', w: 1.8, h: 1.6, ...WALL.sendaiRead, textScale: 0.85 }, -6.15, -36.0, -Math.PI / 2, { label: 'Read: Sendai — structure becomes space', id: 'sendai' });
  flushRails(5.0, G2H, 1.5);
  wallPanel({ type: 'text', w: 2.0, h: 1.6, ...WALL.sendaiModel }, -35.85, -41, Math.PI / 2, { label: 'Read: about the model', id: 'sendaiModel' });
  // frosted, transparent partitions
  B.wallLine(-11, -50.5, -11, -46.5, { h: 3.2, t: 0.06, key: 'frosted' });
  B.wallLine(-11, -41.5, -11, -37.5, { h: 3.2, t: 0.06, key: 'frosted' });
  wallPanel({ type: 'text', w: 1.6, h: 1.4, ...WALL.transparency, textScale: 0.85 }, -11.05, -48.5, -Math.PI / 2, null, 1.6);
  sign({ num: '02', text: 'Structure and Transparency', w: 2.0 }, -29.6, -28.2, Math.PI, 3.0);
  bench(-21, -30.2, 0, 3);
  light(-21, 8.5, -41, 0xf0f5ff, 40, 30, 1.3);
  light(-28, 6, -32, 0xf0f5ff, 10, 16);

  // ================================================== C3  glass bridge G2 → G3
  B.corridor('c3', -6, -44, 11, -44, { ext: 0.25, leftKey: 'glass', rightKey: 'glass' });

  // ================================================== GALLERY 03 (18×18, h=7)
  const G3H = 7;
  B.wallLine(11, -53, 11, -35, { h: G3H, gaps: [{ at: 9, w: 3.6 }] });
  B.wallLine(11, -35, 29, -35, { h: G3H, gaps: [{ at: 9, w: 3.6 }] });
  // controlled openings: a high clerestory over the photographs and one tall slot to the east
  B.wallLine(11, -53, 29, -53, { h: G3H, gaps: [{ at: 9, w: 15, sill: 4.4, dh: 6.2 }] });
  B.wallLine(29, -53, 29, -35, { h: G3H, gaps: [{ at: 15.6, w: 1.4, sill: 0.45, dh: 5.6 }] });
  B.region('g3', rectPoly(11, -53, 29, -35));
  B.slab('ceiling', rectPoly(10.85, -53.15, 29.15, -34.85), G3H, 0.4);
  // repetitive triangulated ceiling structure
  { // diagonal beams clipped to the room rectangle
    const x0 = 11.15, x1 = 28.85, z0 = -52.85, z1 = -35.15, y = G3H - 0.2;
    for (let c = -64; c <= 64; c += 2.4) for (const sgn of [1, -1]) {
      // line: z = sgn * (x - 20) + (-44) + c
      const pts = [];
      for (const x of [x0, x1]) { const z = sgn * (x - 20) - 44 + c; if (z >= z0 && z <= z1) pts.push([x, z]); }
      for (const z of [z0, z1]) { const x = (z + 44 - c) / sgn + 20; if (x > x0 && x < x1) pts.push([x, z]); }
      if (pts.length >= 2) { B.piece(pts[0][0], pts[0][1], pts[1][0], pts[1][1], y - 0.25, y, 0.08, 'wall', false, false);
        B.overhead.push({ kind: 'beam', x1: pts[0][0], z1: pts[0][1], x2: pts[1][0], z2: pts[1][1] }); }
    } }
  const pavilion = new Pavilion(scene, B, mats, 20, -44.5); dynamic.push(pavilion);
  console_(15.2, -38.4, faceYaw(-0.5, 1), { label: 'Operate: Geometry from a Rule', control: 'pavilion' }, 'Geometry from a Rule');
  railQueue = [];
  wallPanel({ type: 'image', w: 3.0, image: 'serpE' }, 15, -52.85, 0, { label: 'View: Serpentine Pavilion 2002', id: 'serpentine' });
  wallPanel({ type: 'image', w: 3.0, image: 'serpI' }, 19.6, -52.85, 0, { label: 'View: Serpentine Pavilion 2002', id: 'serpentine' });
  wallPanel({ type: 'image', w: 3.0, image: 'serpG' }, 24.2, -52.85, 0, { label: 'View: Serpentine Pavilion 2002', id: 'serpentine' });
  wallPanel({ type: 'text', w: 2.0, h: 2.3, ...WALL.serpentine, hint: 'Press E for analysis and sources' }, 28.85, -48.4, -Math.PI / 2, { label: 'Read: Serpentine Pavilion 2002', id: 'serpentine' });
  wallPanel({ type: 'custom', w: 2.6, h: 1.7, draw: drawAlgorithm }, 28.85, -44.8, -Math.PI / 2, { label: 'Read: Geometry from a rule', id: 'serpentine' });
  wallPanel({ type: 'text', w: 1.8, h: 1.7, ...WALL.serpNote, textScale: 0.9 }, 28.85, -41.4, -Math.PI / 2, { label: 'Read: about the model', id: 'serpentine' });
  flushRails(G3H - 0.85, G3H - 0.45, 1.3);
  modelStand('serpentine', 25.8, -38.2, -Math.PI / 2, 'Serpentine Pavilion · 2002', 1.4, G3H - 0.45);
  wallPanel({ type: 'text', w: 2.0, h: 2.0, ...WALL.serpFacts, textScale: 0.85 }, 11.15, -38.6, Math.PI / 2, { label: 'Read: Serpentine — project data', id: 'serpentine' });
  wallPanel({ type: 'text', w: 2.6, h: 1.5, ...WALL.compareSS, textScale: 0.9 }, 25.4, -35.15, Math.PI, { label: 'Read: Comparison — Sendai and Serpentine', id: 'serpentine' });
  sign({ num: '03', text: 'Geometry and Experimentation', w: 2.1 }, 11.15, -49.5, Math.PI / 2, 2.4);
  light(20, 6.2, -38, 0xfaf6ef, 10, 16);
  downlights([...grid([12.6, 27.4], [-51, -47, -43, -39]), ...grid([16, 24], [-36.6, -51.4])], G3H);

  // ================================================== C4  G3 → G4A
  B.corridor('c4', 20, -35, 20, -28.5, { ext: 0.25 });

  // ================================================== GALLERY 04 · ZONE A (dark drum r=6.5, h=6)
  // dark drum with one framed window east toward the skyline (arc runs 15°…375° so the window at 360° is whole)
  B.wallArc(20, -22, 6.5, 15, 375, { h: 6, key: 'charcoal', gaps: [{ a: 90, w: 3.6 }, { a: 270, w: 3.6 }, { a: 360, w: 2.4, sill: 0.8, dh: 3.3 }] });
  downlights(ringPts(20, -22, 5.2, 12, 0.26), 6, 0.07);
  B.region('g4a', circlePoly(20, -22, 6.5), 'floorDark');
  B.slab('ceilingDark', circlePoly(20, -22, 6.65, 48), 6, 0.3);
  const tower = new WindTower(scene, B, mats, 20, -22); dynamic.push(tower);
  console_(17.1, -19.2, faceYaw(-0.75, 0.66), { label: 'Operate: Wind · Sound · Light', control: 'tower' }, 'Wind · Sound · Light');
  modelStand('tower', 22.3, -25.4, faceYaw(-0.6, -0.8), 'Tower of Winds · 1986', 1.3, 6, { tower });
  circPanel({ type: 'image', w: 2.4, image: 'winds', glow: 0.55 }, 20, -22, 6.5, 160, { label: 'View: Tower of Winds', id: 'winds' });
  circPanel({ type: 'text', w: 1.7, h: 2.1, dark: true, glow: 0.7, ...WALL.winds, hint: 'Press E for analysis and sources' }, 20, -22, 6.5, 205, { label: 'Read: Tower of Winds (1986)', id: 'winds' });
  circPanel({ type: 'image', w: 1.4, image: 'windsPlan', glow: 0.55 }, 20, -22, 6.5, 335, { label: 'View: Tower of Winds plans', id: 'winds' });
  circPanel({ type: 'text', w: 1.7, h: 1.6, dark: true, glow: 0.7, ...WALL.windsNote, textScale: 0.9 }, 20, -22, 6.5, 25, { label: 'Read: about the installation', id: 'winds' });
  circPanel({ type: 'text', w: 1.6, h: 1.7, dark: true, glow: 0.7, ...WALL.windsLevels, textScale: 0.85 }, 20, -22, 6.5, 122, { label: 'Read: Tower of Winds — levels', id: 'winds' });
  circPanel({ type: 'text', w: 1.6, h: 1.6, dark: true, glow: 0.7, ...WALL.windsIdea, textScale: 0.85 }, 20, -22, 6.5, 236, { label: 'Read: Unpredictable architecture', id: 'winds' });

  // ================================================== C5  G4A → G4B
  B.corridor('c5', 20, -15.5, 20, -15, { ext: 0.25, leftKey: 'charcoal', rightKey: 'charcoal' });

  // ================================================== GALLERY 04 · ZONE B (Tama, 22×18, h=6)
  const G4H = 6;
  B.wallLine(14, -15, 36, -15, { h: G4H, gaps: [{ at: 6, w: 3.6 }] });
  B.wallLine(14, 3, 36, 3, { h: G4H, gaps: [{ at: 10, w: 3.6 }] });
  B.wallLine(14, -15, 14, 3, { h: G4H });
  B.wallLine(36, -15, 36, 3, { h: G4H, key: 'glass', mullions: 2.25 });
  B.region('g4b', rectPoly(14, -15, 36, 3));
  const g4Sky = [[17, -12.5], [17, 0.5], [34.5, -6]];
  B.slab('ceiling', rectPoly(13.85, -15.15, 36.15, 3.15), G4H, 0.3, g4Sky.map(([x, z]) => circlePoly(x, z, 0.8, 24)));
  g4Sky.forEach(([x, z]) => skylight(x, z, 0.8, G4H));
  archField(B, [17.6, 22, 24.6, 29.4, 33.4], [-11, -6.6, -3.6, 0.2]);
  railQueue = [];
  wallPanel({ type: 'text', w: 1.8, h: 2.3, ...WALL.tama, hint: 'Press E for analysis and sources' }, 14.15, -12.0, Math.PI / 2, { label: 'Read: Tama Art University Library (2007)', id: 'tama' });
  wallPanel({ type: 'image', w: 2.0, image: 'tamaE' }, 14.15, -9.2, Math.PI / 2, { label: 'View: Tama Library', id: 'tama' });
  wallPanel({ type: 'image', w: 1.8, image: 'tamaI' }, 14.15, -6.4, Math.PI / 2, { label: 'View: Tama Library', id: 'tama' });
  wallPanel({ type: 'image', w: 3.0, image: 'tamaS' }, 14.15, -2.7, Math.PI / 2, { label: 'View: Tama Library section', id: 'tama' });
  flushRails(G4H - 0.5, G4H, 1.1);
  wallWasher(14.6, 2.85, 21.8, 2.85, Math.PI, 5.6, 4.2);
  modelStand('tama', 31.4, -1.7, -Math.PI / 2, 'Tama Library · 2007', 1.3, 5.2);
  wallPanel({ type: 'text', w: 2.0, h: 2.0, ...WALL.tamaFacts, textScale: 0.85 }, 16.6, 2.85, Math.PI, { label: 'Read: Tama — project data', id: 'tama' });
  wallPanel({ type: 'text', w: 1.8, h: 1.6, ...WALL.tamaCave, textScale: 0.85 }, 19.9, 2.85, Math.PI, { label: 'Read: Tama — a modern cave', id: 'tama' });
  wallPanel({ type: 'text', w: 2.6, h: 1.5, ...WALL.compareST, textScale: 0.9 }, 31.0, -14.85, 0, { label: 'Read: Comparison — tubes and arches', id: 'tama' });
  wallPanel({ type: 'text', w: 1.8, h: 1.5, ...WALL.tamaNote, textScale: 0.9 }, 30.5, 2.85, Math.PI, { label: 'Read: about the installation', id: 'tama' });
  sign({ num: '04', text: 'Architecture and Environment', w: 2.1 }, 25.5, -14.85, 0, 2.6);
  light(25, 5.0, -6, 0xfffaf2, 30, 22, 1.4);
  downlights(grid([15.6, 19.8, 23.3, 27, 31.4, 34.7], [-13.2, -8.8, -5.1, -1.7, 1.6]).filter(([x, z]) => !(x > 34 && z > -7 && z < -5)), G4H);

  // ================================================== C6  G4B → Reflection
  B.corridor('c6', 24, 3, 24, 6.0, { ext: 0.25 });

  // ================================================== FINAL REFLECTION (circle r=7, h=5)
  // one large panoramic window (50°…140°, ≈11 m of glass) framing the southern skyline; solid wall elsewhere
  B.wallArc(24, 13, 7, 50, 140, { h: 5, key: 'glass', mullions: true, step: 1.6 });
  B.wallArc(24, 13, 7, 140, 410, { h: 5, gaps: [{ a: 270, w: 3.6 }, { a: 208.4, w: 3.6 }] });
  B.region('refl', circlePoly(24, 13, 7));
  B.slab('ceiling', circlePoly(24, 13, 7.3, 48), 5, 0.3, [circlePoly(24, 13, 1.8, 32)]);
  { const g = new THREE.CylinderGeometry(1.8, 1.8, 0.8, 32, 1, true); g.translate(24, 5.4, 13); B.addGeo('ceiling', g);
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), mats.frosted); d.rotation.x = Math.PI / 2; d.position.set(24, 5.05, 13); scene.add(d);
    const sky = skyDisc(new THREE.CircleGeometry(1.8, 32)); sky.rotation.x = Math.PI / 2; sky.position.set(24, 5.78, 13); scene.add(sky);
    wash(24, 0.015, 13, 0, 8, 8, 0.14, true, 0xfff3e0, 'day'); }
  cove(24, 13, 6.55, 6.75, 5);
  // timeline screen: faces the window, its back greets the visitor at the entrance
  B.wallLine(21, 8.8, 27, 8.8, { h: 3.2, t: 0.25 });
  wallPanel({ type: 'custom', w: 5.6, h: 1.5, draw: drawTimeline }, 24, 8.925, 0, { label: 'Read: Conclusion', id: 'reflection' }, 1.65);
  sign({ num: '05', text: 'Final Reflection · Form · Space · Environment', w: 3.4 }, 24, 8.665, Math.PI, 2.82);
  wallPanel({ type: 'text', w: 3.6, h: 1.75, textScale: 1.35, ...WALL.task }, 24, 8.665, Math.PI, { label: 'Your task: open the question', control: 'station' }, 1.58);
  circPanel({ type: 'text', w: 1.7, h: 1.8, ...WALL.form }, 24, 13, 7, -40, { label: 'Read: Conclusion — Form', id: 'reflection' });
  circPanel({ type: 'text', w: 1.7, h: 1.8, ...WALL.space }, 24, 13, 7, -5, { label: 'Read: Conclusion — Space', id: 'reflection' });
  circPanel({ type: 'text', w: 1.7, h: 1.8, ...WALL.env }, 24, 13, 7, 30, { label: 'Read: Conclusion — Environment', id: 'reflection' });
  circPanel({ type: 'custom', w: 2.4, h: 1.7, draw: drawConcepts }, 24, 13, 7, 160, { label: 'Read: Conclusion', id: 'reflection' });
  circPanel({ type: 'text', w: 1.7, h: 1.9, ...WALL.conclusion, hint: 'Press E for the full conclusion' }, 24, 13, 7, 244, { label: 'Read: Conclusion', id: 'reflection' });
  const station = new ReflectionStation(scene, B, mats, 24, 12.2); dynamic.push(station);
  reg(station.hit, { label: 'Answer the question: FORM, SPACE or ENVIRONMENT?', control: 'station' });
  light(24, 4.3, 13, 0xfdfaf5, 16, 14);

  // ================================================== C7  Reflection → Atrium
  B.corridor('c7', 10.55, 5.71, 17.85, 9.67, { ext: 0.25 });

  // global light
  const hemi = new THREE.HemisphereLight(0xeef2f6, 0x9d968b, 0.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3e3, 1.1); sun.position.set(-40, 100, 30); scene.add(sun);
  light(0, 6.5, 0, 0xfff6ea, 14, 24, 1.4);
  downlights(ringPts(24, 13, 5.4, 10, 0.3), 5, 0.07);
  Object.assign(lit, { hemi, sun, city, tower, pavilion });

  const meshes = B.finalize();

  // --------------------------------------------- walkable-region queries
  const regions = B.regions;
  function regionAt(x, z) {
    for (const r of regions) if (pointInPoly(x, z, r.poly)) return r.id;
    return null;
  }
  const floors = meshes.filter(m => m.name === 'arch:floor' || m.name === 'arch:floorDark');

  return {
    B, mats, meshes, floors, ground, interactables, regions, regionAt, lit, city, stands,
    installations: { sendai, pavilion, tower, station },
    update(dt, t) { for (const d of dynamic) d.update(dt, t); },
  };

  // ============================================ local builders
  function archField(B, xs, zs, H = 5.2, spring = 2.5, pw = 0.4, t = 0.22) {
    const geos = [];
    const shapeFor = (grid) => {
      const s = new THREE.Shape(); s.moveTo(-pw / 2, 0);
      for (let j = 0; j < grid.length - 1; j++) {
        const a = grid[j] + pw / 2, b = grid[j + 1] - pw / 2;
        s.lineTo(a, 0); s.lineTo(a, spring); s.absarc((a + b) / 2, spring, (b - a) / 2, Math.PI, 0, true); s.lineTo(b, 0);
      }
      const e = grid[grid.length - 1] + pw / 2; s.lineTo(e, 0); s.lineTo(e, H); s.lineTo(-pw / 2, H); s.closePath();
      return s;
    };
    const gx = xs.map(x => x - xs[0]), gz = zs.map(z => z - zs[0]);
    for (const z of zs) { const g = new THREE.ExtrudeGeometry(shapeFor(gx), { depth: t, bevelEnabled: false, curveSegments: 20 }); g.translate(xs[0], 0, z - t / 2); geos.push(g);
      B.mapLines.push({ x1: xs[0], z1: z, x2: xs[xs.length - 1], z2: z, kind: 'arch' }); }
    for (const x of xs) { const g = new THREE.ExtrudeGeometry(shapeFor(gz), { depth: t, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -t / 2); g.rotateY(-Math.PI / 2); g.translate(x, 0, zs[0]); geos.push(g);
      B.mapLines.push({ x1: x, z1: zs[0], x2: x, z2: zs[zs.length - 1], kind: 'arch' }); }
    for (const x of xs) for (const z of zs) B.addCircle(x, z, 0.3);
    geos.forEach(g => B.addGeo('arch', g));
  }
}

// ===================================================== REFLECTION STATION
class ReflectionStation {
  constructor(scene, B, mats, x, z) {
    this.key = 'beyondform.votes';
    this.votes = this.load();
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.9, 40), mats.plinth); ped.position.y = 0.45; g.add(ped);
    this.hit = ped; B.addCircle(x, z, 0.95);
    this.cols = ['FORM', 'SPACE', 'ENVIRONMENT'].map((k, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 16), new THREE.MeshBasicMaterial({ color: [0xdfe8f0, 0xcfe0ec, 0xbcd3e4][i], toneMapped: false }));
      const a = i / 3 * Math.PI * 2 - Math.PI / 2; m.position.set(Math.cos(a) * 0.45, 0.9, Math.sin(a) * 0.45); g.add(m); return m;
    });
    this.top = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40), new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.4 })); this.top.rotation.x = -Math.PI / 2; this.top.position.y = 0.905; g.add(this.top);
    // a name above every light column, in the current language
    this.tags = ['FORM', 'SPACE', 'ENVIRONMENT'].map((k, i) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 96;
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false })); s.scale.set(0.64, 0.12, 1);
      s.position.set(this.cols[i].position.x, 1, this.cols[i].position.z); g.add(s);
      const paint = () => {
        const x = c.getContext('2d'); x.fillStyle = '#2a2b2e'; x.fillRect(0, 0, 512, 96);
        x.fillStyle = '#f2f1ee'; x.font = '600 52px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(I18N.t(k), 256, 50, 490); tex.needsUpdate = true;
      };
      paint(); I18N.onChange(paint); return s;
    });
    this.refresh();
  }
  load() { try { return JSON.parse(localStorage.getItem(this.key)) ?? { FORM: 0, SPACE: 0, ENVIRONMENT: 0 }; } catch { return { FORM: 0, SPACE: 0, ENVIRONMENT: 0 }; } }
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.votes)); } catch {} this.refresh(); }
  // one answer per visitor: choosing again changes the answer instead of adding another one
  vote(k) { if (this.mine === k) return; if (this.mine) this.votes[this.mine] = Math.max(0, this.votes[this.mine] - 1); this.votes[k]++; this.mine = k; this.save(); }
  refresh() {
    const max = Math.max(1, ...Object.values(this.votes));
    ['FORM', 'SPACE', 'ENVIRONMENT'].forEach((k, i) => { const h = 0.15 + 0.75 * this.votes[k] / max; const c = this.cols[i]; c.scale.y = h; c.position.y = 0.9 + h / 2; this.tags[i].position.y = 0.9 + h + 0.12 + i * 0.14; });
  }
  update(dt, t) { this.cols.forEach((c, i) => c.material.color.setScalar(0.75 + 0.25 * Math.sin(t * 1.2 + i * 2))); }
  controls() {
    const self = this, KEYS = ['FORM', 'SPACE', 'ENVIRONMENT'], total = () => Object.values(this.votes).reduce((a, b) => a + b, 0);
    const spec = {
      title: 'Your reflection',
      note: 'You have seen six projects by Toyo Ito. Now say what you think. There is no right or wrong answer.',
      controls: [
        { type: 'html', html: '<p class="cp-question">Which idea matters most in Toyo Ito’s architecture?</p><p class="cp-hint">Click one of the three answers:</p>' },
        { type: 'choices', items: KEYS.map(k => ({ label: k, text: REFLECTION[k].text, active: () => self.mine === k, onClick: () => { self.vote(k); return true; } })) },
        { type: 'html', html: () => self.mine
          ? `<div class="cp-answer"><b>Your answer is saved. Now explain it to your group:</b><p>Which project convinced you, and why?</p><p>${REFLECTION[self.mine].see}</p><p>${REFLECTION[self.mine].ask}</p></div>`
          : '<p class="cp-hint">Not sure? Close this window and read the three panels on the wall: FORM, SPACE and ENVIRONMENT.</p>' },
        { type: 'html', html: () => '<div class="cp-lab"><span>Answers of all visitors</span></div><div class="votes">' + KEYS.map(k => { const p = total() ? Math.round(self.votes[k] / total() * 100) : 0; return `<div class="vrow"><span>${k}</span><div class="vbar"><i style="width:${p}%"></i></div><b>${self.votes[k]}</b></div>`; }).join('') + `</div><p class="cp-hint">${total()} answer(s) on this computer. The columns of light on the table show the same result.</p>` },
        { type: 'buttons', label: 'For the next person', items: [
          { label: 'Next visitor', onClick: () => { self.mine = null; return true; } },
          { label: 'Delete all answers', onClick: () => { self.votes = { FORM: 0, SPACE: 0, ENVIRONMENT: 0 }; self.mine = null; self.save(); return true; } }] },
      ],
    };
    return spec;
  }
}

// ===================================================== CUSTOM PANEL GRAPHICS
function drawAlgorithm(ctx, W, H, s) {
  ctx.fillStyle = '#f7f6f3'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top'; ctx.fillStyle = '#3f6f8f'; ctx.font = `600 ${s * 0.78}px Inter, Arial`; ctx.fillText('CONCEPTUAL DIAGRAM', s * 2, s * 1.8);
  ctx.fillStyle = '#1f2124'; ctx.font = `500 ${s * 2}px "Cormorant Garamond", Georgia, serif`; ctx.fillText('Inscribe · Rotate · Repeat', s * 2, s * 3.2);
  const box = H * 0.46, y0 = H * 0.335;
  [[0.5, 6, 'ratio t = 0.50'], [0.3, 11, 'ratio t = 0.30']].forEach(([t, n, label], k) => {
    const x0 = W * 0.08 + k * W * 0.47;
    let Q = [[0, 0], [1, 0], [1, 1], [0, 1]];
    ctx.strokeStyle = '#2a2b2e'; ctx.lineWidth = Math.max(1.5, s * 0.08);
    for (let i = 0; i <= n; i++) {
      ctx.beginPath(); Q.forEach(([x, y], j) => { const X = x0 + x * box, Y = y0 + y * box; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath();
      if (i % 2 === 1) { ctx.fillStyle = 'rgba(63,111,143,0.12)'; ctx.fill(); }
      ctx.stroke();
      Q = Q.map((p, j) => [p[0] + (Q[(j + 1) % 4][0] - p[0]) * t, p[1] + (Q[(j + 1) % 4][1] - p[1]) * t]);
    }
    ctx.fillStyle = '#6b6e73'; ctx.font = `500 ${s * 0.85}px Inter, Arial`; ctx.fillText(label + ` · ${n} steps`, x0, y0 + box + s * 0.6);
  });
  ctx.fillStyle = '#6b6e73'; ctx.font = `400 ${s * 0.72}px Inter, Arial`;
  ctx.fillText('Simplified rule used by the model in this room — not the original algorithm.', s * 2, H - s * 2.6);
  ctx.fillStyle = '#7b7e83'; ctx.font = `400 ${s * 0.66}px Inter, Arial`; ctx.fillText(citeText([CURATORIAL, 'archdaily2013serp']), s * 2, H - s * 1.5);
}

function drawTimeline(ctx, W, H, s) {
  ctx.fillStyle = '#f7f6f3'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top'; ctx.fillStyle = '#3f6f8f'; ctx.font = `600 ${H * 0.06}px Inter, Arial`; ctx.fillText('TIMELINE', W * 0.025, H * 0.07);
  ctx.fillStyle = '#1f2124'; ctx.font = `500 ${H * 0.1}px "Cormorant Garamond", Georgia, serif`; ctx.fillText('Toyo Ito — selected works and events', W * 0.025, H * 0.14);
  const y = H * 0.53, xa = W * 0.04, xb = W * 0.97, Y0 = 1938, Y1 = 2016;
  ctx.fillStyle = '#2a2b2e'; ctx.fillRect(xa, y - 2, xb - xa, 4);
  const projects = new Set([1976, 1984, 1986, 2001, 2002, 2007]);
  // labels that would collide with their neighbour on the same side are pushed apart
  const labs = TIMELINE.map(([yr, label]) => {
    ctx.font = `500 ${H * 0.058}px Inter, Arial`; const x = xa + (yr - Y0) / (Y1 - Y0) * (xb - xa);
    return { x, w: ctx.measureText(I18N.t(label)).width };
  });
  for (let k = 0; k < 40; k++) for (let i = 0; i < labs.length; i++) {
    const a = labs[i], b = labs[i + 2];
    a.x = Math.min(W * 0.99 - a.w / 2, Math.max(W * 0.01 + a.w / 2, a.x));
    if (b) { const d = a.x + a.w / 2 + H * 0.07 - (b.x - b.w / 2); if (d > 0) { a.x -= d / 2; b.x += d / 2; } }
  }
  TIMELINE.forEach(([yr, label], i) => {
    const x = xa + (yr - Y0) / (Y1 - Y0) * (xb - xa), up = i % 2 === 0, p = projects.has(yr);
    ctx.fillStyle = p ? '#3f6f8f' : '#9a9da2';
    ctx.beginPath(); ctx.arc(x, y, p ? H * 0.025 : H * 0.016, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 1, up ? y - H * 0.135 : y, 2, H * (up ? 0.135 : 0.16));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1f2124'; ctx.font = `600 ${H * 0.07}px Inter, Arial`;
    ctx.fillText(String(yr), x, up ? y - H * 0.27 : y + H * 0.18);
    ctx.fillStyle = p ? '#1f2124' : '#6b6e73'; ctx.font = `${p ? 500 : 400} ${H * 0.058}px Inter, Arial`;
    ctx.fillText(label, labs[i].x, up ? y - H * 0.2 : y + H * 0.26);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#d3d0c9'; ctx.fillRect(W * 0.025, H * 0.86, W * 0.95, 2);
  ctx.fillStyle = '#7b7e83'; ctx.font = `400 ${H * 0.045}px Inter, Arial`; ctx.fillText(citeText(['pritzkerBio', 'naja2013', 'pollock2008']), W * 0.025, H * 0.89);
}

function drawConcepts(ctx, W, H, s) {
  ctx.fillStyle = '#f7f6f3'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top'; ctx.fillStyle = '#3f6f8f'; ctx.font = `600 ${s * 0.8}px Inter, Arial`; ctx.fillText('COMPARATIVE DIAGRAM', s * 1.8, s * 1.5);
  ctx.fillStyle = '#1f2124'; ctx.font = `500 ${s * 1.6}px "Cormorant Garamond", Georgia, serif`; ctx.fillText('Projects and concepts', s * 1.8, s * 2.7);
  const { concepts, projects } = CONCEPT_LINKS;
  const top = H * 0.3, bot = H * 0.86, lx = W * 0.36, rx = W * 0.66;
  const py = (i) => top + (bot - top) * i / (projects.length - 1), cy = (j) => top + (bot - top) * (j + 0.5) / concepts.length - (bot - top) / 6 + (bot - top) / 6;
  projects.forEach(([name, yr, w], i) => w.forEach((wt, j) => {
    if (!wt) return; ctx.strokeStyle = `rgba(63,111,143,${0.18 + wt * 0.22})`; ctx.lineWidth = wt * s * 0.18;
    ctx.beginPath(); ctx.moveTo(lx, py(i)); ctx.bezierCurveTo((lx + rx) / 2, py(i), (lx + rx) / 2, cy(j), rx, cy(j)); ctx.stroke();
  }));
  ctx.textBaseline = 'middle';
  projects.forEach(([name, yr], i) => { ctx.textAlign = 'right'; ctx.fillStyle = '#1f2124'; ctx.font = `500 ${s * 0.82}px Inter, Arial`; ctx.fillText(name, lx - s * 0.6, py(i) - s * 0.3); ctx.fillStyle = '#6b6e73'; ctx.font = `400 ${s * 0.65}px Inter, Arial`; ctx.fillText(String(yr), lx - s * 0.6, py(i) + s * 0.5);
    ctx.fillStyle = '#2a2b2e'; ctx.beginPath(); ctx.arc(lx, py(i), s * 0.22, 0, 7); ctx.fill(); });
  concepts.forEach((c, j) => { ctx.textAlign = 'left'; ctx.fillStyle = '#3f6f8f'; ctx.beginPath(); ctx.arc(rx, cy(j), s * 0.35, 0, 7); ctx.fill(); ctx.fillStyle = '#1f2124'; ctx.font = `600 ${s * 0.95}px Inter, Arial`; ctx.fillText(c, rx + s * 0.8, cy(j)); });
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#6b6e73'; ctx.font = `400 ${s * 0.6}px Inter, Arial`;
  wrap(ctx, I18N.t('Line weight = strength of relation.') + ' ' + citeText([CURATORIAL, 'pritzkerJury', 'turnbull2012']), s * 1.8, H - s * 2.2, W - s * 3.6, s * 0.85);
}
