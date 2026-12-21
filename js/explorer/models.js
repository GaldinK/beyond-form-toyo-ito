// =====================================================================
// CONCEPTUAL MODELS for the Model Explorer (and the miniatures on the
// gallery stands). Every model is an EDUCATIONAL INTERPRETATION built from
// the principles described in the cited sources — none is a survey-accurate
// reconstruction of a Toyo Ito building.
//
// buildModel(key, ctx) returns:
//   { group, title, sub, infoId, view, size, layers[], controls[], notes[],
//     about[[heading, text]], legend?, dark?, update(dt, t) }
// =====================================================================
import * as THREE from 'three';
import { latticeTube, merge, barGeo, beamGeo, rng } from '../world/geom.js';
import { perforationTexture } from '../world/materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const P = (x, z) => new THREE.Vector2(x, -z);        // plan (x,z) → shape coords (extrude along +y after rotateX)
const rad = (d) => d * Math.PI / 180;
const ACCENT = 0x3f6f8f;

function extrudePlan(shape, h, y = 0, curve = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: curve });
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
// ring sector wall between radii r0..r1 from a0..a1 (degrees, plan angle: x = cos, z = sin)
function ringWall(r0, r1, a0, a1, h, y = 0) {
  const s = new THREE.Shape(), n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 4));
  for (let i = 0; i <= n; i++) { const a = rad(a0 + (a1 - a0) * i / n); const p = P(r1 * Math.cos(a), r1 * Math.sin(a)); i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); }
  for (let i = n; i >= 0; i--) { const a = rad(a0 + (a1 - a0) * i / n); const p = P(r0 * Math.cos(a), r0 * Math.sin(a)); s.lineTo(p.x, p.y); }
  return extrudePlan(s, h, y);
}
// split an angular range into solid pieces around gaps [{a, w(deg)}]
function pieces(a0, a1, gaps = []) {
  const out = []; let cur = a0;
  for (const g of [...gaps].sort((p, q) => p.a - q.a)) { if (g.a - g.w / 2 > cur) out.push([cur, g.a - g.w / 2]); cur = g.a + g.w / 2; }
  if (cur < a1) out.push([cur, a1]); return out;
}
// moving dots along a curve (circulation)
function flowDots(curve, n, color = ACCENT, r = 0.11) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color });
  const dots = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat); g.add(m); return m; });
  const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, r * 0.28, 6, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }));
  g.add(line);
  g.userData.update = (t) => dots.forEach((d, i) => d.position.copy(curve.getPointAt(((t * 0.06) + i / n) % 1)));
  g.userData.update(0);
  return g;
}
function lightPool(x, y, z, r, color = 0xfff2d6, op = 0.5) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m;
}
const group = (...objs) => { const g = new THREE.Group(); objs.flat().forEach(o => o && g.add(o)); return g; };
const mesh = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };

// ---------------------------------------------------------------- WHITE U (1976)
function whiteU() {
  const white = M(0xf4f3ef, { roughness: 0.85 }), roofM = M(0xe9e7e1, { roughness: 0.9, side: THREE.DoubleSide });
  const R = 6.2, r = 3.4, T = 0.28, HO = 3.6, HI = 2.6, A0 = 32, A1 = 328;
  const floor = mesh(ringWall(r, R, A0, A1, 0.12), M(0xd9d4ca), false);
  // enclosure: tall blind outer wall toward the city, lower inner wall with openings to the court
  const outer = pieces(A0, A1).map(([a, b]) => mesh(ringWall(R - T, R, a, b, HO), white));
  const inner = pieces(A0, A1, [{ a: 150, w: 9 }, { a: 210, w: 9 }, { a: 95, w: 5 }, { a: 265, w: 5 }]).map(([a, b]) => mesh(ringWall(r, r + T, a, b, HI), white));
  const lintels = [150, 210, 95, 265].map(a => mesh(ringWall(r, r + T, a - 5, a + 5, 0.35, HI - 0.35), white));
  const endWall = (a, door) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)), L = R - r, out = [];
    const seg = (d0, d1, h = HO) => { const g = new THREE.BoxGeometry(d1 - d0, h, T); g.translate((d0 + d1) / 2, h / 2, 0); g.rotateY(-rad(a)); out.push(mesh(g, white)); };
    if (door) { seg(r, r + L * 0.36); seg(r + L * 0.64, R); const lt = new THREE.BoxGeometry(L * 0.28, 0.6, T); lt.translate(r + L * 0.5, HO - 0.3, 0); lt.rotateY(-rad(a)); out.push(mesh(lt, white)); } else seg(r, R);
    return out; };
  const ends = [...endWall(A0, false), ...endWall(A1, true)];
  // roof: one sloping ring falling from the outer wall to the court, with three narrow top-light slits
  const slits = [{ a: 100, w: 2.2 }, { a: 180, w: 2.2 }, { a: 260, w: 2.2 }];
  const roofGeo = (a, b) => { const n = Math.ceil((b - a) / 3), pos = [];
    for (let i = 0; i < n; i++) { const u0 = rad(a + (b - a) * i / n), u1 = rad(a + (b - a) * (i + 1) / n);
      const o0 = V(R * Math.cos(u0), HO, R * Math.sin(u0)), o1 = V(R * Math.cos(u1), HO, R * Math.sin(u1));
      const i0 = V(r * Math.cos(u0), HI, r * Math.sin(u0)), i1 = V(r * Math.cos(u1), HI, r * Math.sin(u1));
      pos.push(...o0.toArray(), ...i0.toArray(), ...o1.toArray(), ...o1.toArray(), ...i0.toArray(), ...i1.toArray()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  const roof = group(pieces(A0, A1, slits).map(([a, b]) => mesh(roofGeo(a, b), roofM)));
  // court (the void at the centre) + garden wall closing the U
  const cs = new THREE.Shape(); const n = 40;
  for (let i = 0; i <= n; i++) { const a = rad(A0 + (A1 - A0) * i / n); const p = P(r * Math.cos(a), r * Math.sin(a)); i ? cs.lineTo(p.x, p.y) : cs.moveTo(p.x, p.y); }
  const ce = P(R * Math.cos(rad(A1)) - 0.2, R * Math.sin(rad(A1))), cb = P(R * Math.cos(rad(A0)) - 0.2, R * Math.sin(rad(A0))); cs.lineTo(ce.x, ce.y); cs.lineTo(cb.x, cb.y);
  const grass = mesh(extrudePlan(cs, 0.05), M(0x9aab84, { roughness: 1 }), false);
  const gw = new THREE.BoxGeometry(0.22, 1.8, 2 * R * Math.sin(rad(A0)) + 0.2); gw.translate(R * Math.cos(rad(A0)) - 0.1, 0.9, 0);
  const tree = group(mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.2, 6).translate(-0.6, 1.1, 0.3), M(0x6d6257)), mesh(new THREE.IcosahedronGeometry(0.9, 1).translate(-0.6, 2.6, 0.3), M(0x7f9a68, { flatShading: true })));
  const court = group(grass, mesh(gw, white), tree);
  // light: pools under the slits + glowing slit edges
  const light = group(slits.map(s => { const a = rad(s.a), rr = (R + r) / 2; return lightPool(rr * Math.cos(a), 0.14, rr * Math.sin(a), 1.3, 0xfff1d6, 0.75); }),
    slits.map(s => { const a = rad(s.a); const g = barGeo(V(r * Math.cos(a), HI + 0.02, r * Math.sin(a)), V(R * Math.cos(a), HO + 0.02, R * Math.sin(a)), 0.05, 6); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff4dc })); }));
  // circulation: entrance at the 328° end, along the curve to the dark far end
  const path = new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => { const a = rad(A1 + 6 - (A1 - A0 + 2) * i / 25); const rr = i === 0 ? R + 1.4 : (R + r) / 2; return V(rr * Math.cos(a), 0.3, rr * Math.sin(a)); }));
  const circ = flowDots(path, 6);
  const enclosure = group(outer, inner, lintels, ends);
  const g = group(floor, enclosure, roof, court, light, circ);
  let ghost = false; const ghostMat = M(0xf4f3ef, { transparent: true, opacity: 0.25, depthWrite: false });
  const setGhost = (on) => { ghost = on; enclosure.traverse(o => { if (o.isMesh) o.material = on ? ghostMat : white; }); };
  return {
    group: g, title: 'White U', sub: '1976 · Nakano, Tokyo', infoId: 'whiteU', size: 14,
    view: { target: [0, 1.2, 0], dist: 17, polar: 52, az: 215 },
    layers: [{ label: 'Roof (with top-light slits)', obj: roof }, { label: 'Enclosure walls', obj: enclosure }, { label: 'Courtyard (the void at the centre)', obj: court }, { label: 'Circulation along the curve', obj: circ }, { label: 'Daylight from the slits', obj: light }],
    controls: [{ type: 'buttons', label: 'Enclosure walls', items: [{ label: 'Solid', active: () => !ghost, onClick: () => { setGhost(false); return true; } }, { label: 'Transparent', active: () => ghost, onClick: () => { setGhost(true); return true; } }] }],
    notes: [{ p: [0, 0.8, 0], t: 'Court — the void at the centre' }, { p: [5.2, 1.2, -4.6], t: 'Entrance' }, { p: [-4.8, 3.9, 0], t: 'Top-light slit' }, { p: [0.6, 1.4, -4.9], t: 'Living' }, { p: [-4.9, 1.4, 1.2], t: 'Dining' }, { p: [3.4, 1.4, 4.5], t: 'Quiet, darker end' }, { p: [-5.4, 3.0, -4.6], t: 'Blind outer wall to the city' }],
    about: [
      ['Concept', 'An introverted, U-shaped house built in 1976 for Ito\'s sister: its openings face an inner court rather than the street.', ['stott2013', 'wronski2013']],
      ['What to explore', 'Hide the roof to read the plan as a single curved corridor-room, where the bend of the space rather than walls separates zones. Switch the walls to transparent to see how the house turns around the court.', ['cur']],
      ['Light', 'White U was Ito\'s first experiment with how light enters a building; in the model, top lights and the court produce gradients of brightness along the curved walls.', ['wronski2013', 'cur']],
      ['Significance', 'Form generated by enclosure, architecture organised around a void — read in this exhibition as a starting point for Ito\'s later work. Demolished in 1997.', ['cur', 'pritzkerBio']],
    ],
  };
}

// ---------------------------------------------------------------- SILVER HUT (1984)
function silverHut() {
  const conc = M(0xcfcac0, { roughness: 0.9 }), steel = M(0x5f646b, { metalness: 0.7, roughness: 0.4 });
  const perf = perforationTexture(); perf.wrapS = perf.wrapT = THREE.RepeatWrapping; perf.repeat.set(10, 6);
  const alu = new THREE.MeshStandardMaterial({ color: 0xd3d7dc, metalness: 0.85, roughness: 0.3, alphaMap: perf, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.95 });
  const clear = new THREE.MeshStandardMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const xs = [-6.5, -3.25, 0, 3.25, 6.5], zs = [-5, -2, 2, 5], CH = 2.2;
  const base = group(mesh(new THREE.BoxGeometry(14, 0.2, 11).translate(0, 0.1, 0), M(0xd9d4ca), false),
    mesh(new THREE.BoxGeometry(6.4, 0.04, 3.9).translate(1.6, 0.22, 0), M(0xb8b2a6), false));
  const cols = [];
  for (const x of xs) for (const z of zs) cols.push(new THREE.BoxGeometry(0.36, CH, 0.36).translate(x, CH / 2 + 0.2, z));
  const columns = group(base, mesh(merge(cols), conc));
  // vaults: one per bay between column lines (z), the central one taller and wider → the court
  const bays = [[-5, -2, 0.55], [-2, 2, 1.35], [2, 5, 0.55]];
  const vy = (z, z0, z1, rise) => CH + 0.2 + rise * Math.sin(Math.PI * (z - z0) / (z1 - z0));
  const latticeG = [], aluG = [], glassG = [], NS = 10;
  bays.forEach(([z0, z1, rise], bi) => {
    const stations = [];
    for (let k = 0; k <= 8; k++) stations.push(-6.5 + 13 * k / 8);
    const pt = (x, j) => { const z = z0 + (z1 - z0) * j / NS; return V(x, vy(z, z0, z1, rise), z); };
    stations.forEach((x, si) => {
      for (let j = 0; j < NS; j++) latticeG.push(barGeo(pt(x, j), pt(x, j + 1), 0.035, 5));       // arch rib
      if (si < stations.length - 1) {
        const x2 = stations[si + 1];
        for (let j = 0; j < NS; j++) {                                                           // triangulated lattice between ribs
          latticeG.push(barGeo(pt(x, j), pt(x2, j + 1), 0.022, 4));
          if (j % 2 === 0) latticeG.push(barGeo(pt(x, j), pt(x2, j), 0.02, 4));
          const q = [pt(x, j), pt(x2, j), pt(x2, j + 1), pt(x, j + 1)].map(v => v.clone().add(V(0, 0.06, 0)));
          const target = (bi === 1 && (si + j) % 3 === 0) || (bi !== 1 && (si * 7 + j) % 5 === 0) ? glassG : aluG;
          target.push(...q[0].toArray(), ...q[1].toArray(), ...q[2].toArray(), ...q[0].toArray(), ...q[2].toArray(), ...q[3].toArray());
        }
      }
    });
    for (const x of xs) latticeG.push(beamGeo(V(x, CH + 0.2, z0), V(x, CH + 0.2, z1), 0.12, 0.12));
  });
  for (const z of zs) latticeG.push(beamGeo(V(-6.5, CH + 0.2, z), V(6.5, CH + 0.2, z), 0.14, 0.14));
  const lattice = mesh(merge(latticeG), steel);
  const toMesh = (arr, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
    const uv = []; for (let i = 0; i < arr.length / 3; i++) uv.push(arr[i * 3] * 0.3, arr[i * 3 + 2] * 0.3); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return mesh(g, mat, false); };
  const skin = group(toMesh(aluG, alu), toMesh(glassG, clear));
  // the court: a fabric awning can close the central bay
  const fab = new THREE.PlaneGeometry(6.2, 3.8, 12, 6); fab.rotateX(-Math.PI / 2);
  const fp = fab.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, CH + 0.05 - 0.25 * Math.sin(Math.PI * (fp.getX(i) / 6.2 + 0.5)) * Math.sin(Math.PI * (fp.getZ(i) / 3.8 + 0.5)));
  fab.translate(1.6, 0, 0); fab.computeVertexNormals();
  const fabric = mesh(fab, M(0xf6f3ea, { transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 1 }), false);
  const g = group(columns, lattice, skin, fabric);
  const st = { explode: 0, cur: 0 };
  return {
    group: g, title: 'Silver Hut', sub: '1984 · Nakano, Tokyo', infoId: 'silverHut', size: 15,
    view: { target: [0, 1.6, 0], dist: 18, polar: 58, az: 205 },
    layers: [{ label: 'Concrete column grid & floor', obj: columns }, { label: 'Steel lattice vaults (structure)', obj: lattice }, { label: 'Roof skin: perforated aluminium + clear fields', obj: skin }, { label: 'Fabric awning over the court', obj: fabric }],
    controls: [{ type: 'slider', label: 'Separate the structural layers', min: 0, max: 1, step: 0.01, fmt: v => v < 0.02 ? 'assembled' : Math.round(v * 100) + '%', get: () => st.explode, set: v => { st.explode = v; } }],
    notes: [{ p: [-6.5, 1.2, -5], t: 'Concrete column grid', layer: 0 }, { p: [-4.5, 3.1, -3.5], t: 'Steel lattice vault', layer: 1 }, { p: [4.8, 3.5, 3.5], t: 'Perforated aluminium skin', layer: 2 }, { p: [1.6, 1.1, 0], t: 'Semi-outdoor court', layer: 3 }],
    about: [
      ['Concept', 'Ito\'s own house (1984), built next to White U in Nakano, Tokyo. A recreation stands today at the Toyo Ito Museum of Architecture, Imabari.', ['pritzkerBio', 'wronski2013', 'tima']],
      ['What to explore', 'Separate the layers to read the construction as a stack of thin systems — support, light roof frames, filtering skin. This layering is a curatorial reading for teaching, not a verified construction description.', ['cur']],
      ['Light and openness', 'The Silver Hut continues the experiments with light begun in White U, but opens up: the boundary between inside and outside becomes adjustable.', ['wronski2013', 'cur']],
      ['Significance', 'From enclosure to lightness within eight years, on neighbouring plots — read here as the beginning of the path to Sendai and Tama.', ['cur']],
    ],
    update(dt) { st.cur += (st.explode - st.cur) * Math.min(1, dt * 5); lattice.position.y = st.cur * 1.3; skin.position.y = st.cur * 2.6; fabric.position.y = st.cur * 0.4; },
  };
}

// ---------------------------------------------------------------- SENDAI MEDIATHEQUE (2001)
function sendai() {
  const S = 7.4, levels = [0.2, 1.45, 2.7, 3.95, 5.2, 6.45, 7.7];
  const FN = { lift: [0x4d86b3, 'Circulation: lifts and stairs'], light: [0xe0b85a, 'Light and air shafts'], serv: [0x8aa77a, 'Services and structure'] };
  const tubes = [
    { x: -2.2, z: -1.8, r: 0.85, f: 'lift', lean: [0.1, 0.05] }, { x: 2.0, z: 2.1, r: 0.8, f: 'lift', lean: [-0.07, 0.08] },
    { x: 0.1, z: -0.3, r: 0.6, f: 'light', lean: [0.09, 0.07] }, { x: -2.6, z: 2.5, r: 0.5, f: 'light', lean: [0.05, -0.08] }, { x: 2.6, z: -2.4, r: 0.5, f: 'light', lean: [-0.08, -0.03] },
    { x: 3.0, z: 0.2, r: 0.32, f: 'serv', lean: [-0.05, 0] }, { x: -0.6, z: 2.9, r: 0.32, f: 'serv', lean: [0, -0.07] }, { x: -3.1, z: 0.3, r: 0.3, f: 'serv', lean: [0.04, 0.02] }, { x: 0.9, z: -3.0, r: 0.3, f: 'serv', lean: [0.02, 0.05] },
  ];
  const posAt = (t, k) => ({ x: t.x + t.lean[0] * k, z: t.z + t.lean[1] * k });
  const plateMat = M(0xf5f5f2, { roughness: 0.6, transparent: true, opacity: 1 });
  const tubeMats = {}; for (const k in FN) tubeMats[k] = M(0xf1f1ee, { metalness: 0.3, roughness: 0.4 });
  const storeys = [];
  levels.forEach((y, k) => {
    const st = new THREE.Group(); storeys.push(st);
    const shape = new THREE.Shape([[-S / 2, -S / 2], [S / 2, -S / 2], [S / 2, S / 2], [-S / 2, S / 2]].map(([x, z]) => P(x, z)));
    for (const t of tubes) { const p = posAt(t, k), h = new THREE.Path(); h.absarc(p.x, -p.z, t.r + 0.08, 0, Math.PI * 2, true); shape.holes.push(h); }
    const pl = mesh(extrudePlan(shape, 0.12, y - 0.12, 24), plateMat); pl.userData.plate = true; st.add(pl);
    st.add(new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry, 30), new THREE.LineBasicMaterial({ color: 0x8a8f96 })));
    if (k < levels.length - 1) for (const t of tubes) {
      const a = posAt(t, k), b = posAt(t, k + 1);
      st.add(mesh(latticeTube(a, b, y, levels[k + 1] - 0.12, t.r, t.r, t.r > 0.7 ? 14 : t.r > 0.45 ? 11 : 8, 0.55, t.r > 0.7 ? 0.035 : 0.025), tubeMats[t.f]));
    }
  });
  const building = group(storeys);
  const H = levels[levels.length - 1] - levels[0];
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0ea, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const mull = [];
  for (let i = 0; i <= 8; i++) { const f = -S / 2 + S * i / 8; for (const [x, z] of [[f, S / 2], [f, -S / 2], [S / 2, f], [-S / 2, f]]) mull.push(new THREE.BoxGeometry(0.03, H, 0.03).translate(x, levels[0] + H / 2, z)); }
  for (const y of levels) for (const [w, d, x, z] of [[S, 0.04, 0, S / 2], [S, 0.04, 0, -S / 2], [0.04, S, S / 2, 0], [0.04, S, -S / 2, 0]]) mull.push(new THREE.BoxGeometry(w, 0.05, d).translate(x, y, z));
  const skin = group([0, 1, 2, 3].map(i => { const p = new THREE.Mesh(new THREE.PlaneGeometry(S, H), glass); const a = i * Math.PI / 2; p.position.set(Math.sin(a) * S / 2, levels[0] + H / 2, Math.cos(a) * S / 2); p.rotation.y = a; return p; }), mesh(merge(mull), M(0x9aa0a6, { metalness: 0.7 }), false));
  const ground = mesh(new THREE.BoxGeometry(S + 1, 0.2, S + 1).translate(0, 0.0, 0), M(0xd9d4ca), false);
  const st = { explode: 0, cur: 0, fn: false, plates: true, skin: true, tubes: true };
  const paint = () => { for (const k in FN) { tubeMats[k].color.set(st.fn ? FN[k][0] : 0xf1f1ee); tubeMats[k].emissive.set(st.fn ? FN[k][0] : 0).multiplyScalar(0.25); } };
  const g = group(ground, building, skin);
  return {
    group: g, title: 'Sendai Mediatheque', sub: '2001 · Sendai', infoId: 'sendai', size: 12,
    view: { target: [0, 3.6, 0], dist: 17, polar: 66, az: 220 },
    layers: [{ label: 'Floor plates', obj: null, get: () => st.plates, set: (v) => { st.plates = v; plateMat.opacity = v ? 1 : 0.08; plateMat.depthWrite = v; } }, { label: 'Glazed facade skin (hidden in exploded view)', obj: null, get: () => st.skin, set: (v) => { st.skin = v; } }, { label: 'Lattice tubes', obj: null, get: () => st.tubes, set: (v) => { st.tubes = v; building.traverse(o => { if (o.isMesh && !o.userData.plate) o.visible = v; }); } }],
    controls: [
      { type: 'slider', label: 'Exploded view (separate the floors)', min: 0, max: 1, step: 0.01, fmt: v => v < 0.02 ? 'assembled' : Math.round(v * 100) + '%', get: () => st.explode, set: v => { st.explode = v; } },
      { type: 'slider', label: 'Facade transparency', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '% clear', get: () => 1 - (glass.opacity - 0.04) / 0.8, set: v => { glass.opacity = 0.04 + 0.8 * (1 - v); } },
      { type: 'toggle', label: 'Colour the tubes by function', get: () => st.fn, set: v => { st.fn = v; paint(); } },
      { type: 'html', html: () => st.fn ? `<div class="ex-legend">${Object.values(FN).map(([c, l]) => `<span><i style="background:#${c.toString(16).padStart(6, '0')}"></i>${l}</span>`).join('')}</div>` : '' },
    ],
    notes: [{ p: [-2.2, 8.3, -1.8], t: 'Tube — structure + lifts and stairs' }, { p: [0.1, 7.9, -0.3], t: 'Tube — light and air' }, { p: [3.7, 4.0, 3.7], t: 'Plate — thin steel honeycomb slab' }, { p: [-3.7, 2.0, 3.7], t: 'Skin — glazed facade, encloses, does not carry' }],
    about: [
      ['Concept', 'A media centre reduced to PLATES (floor slabs of honeycomb steel with concrete), TUBES (13 steel lattice tubes) and SKIN (the facade).', ['pritzkerBio', 'sasaki2002', 'witte2002']],
      ['What to explore', 'Open the exploded view: the plates separate and every tube reads as one continuous vertical system. Colour the tubes by function — movement, light and air, services. Make the facade clear or opaque to see how the skin encloses without carrying.', ['cur', 'witte2002']],
      ['Open plan', 'Because the tubes stand irregularly, each floor reads as a free field without fixed walls.', ['witte2002', 'cur']],
      ['Significance', 'Structure stops being hidden: it becomes the organiser of space, movement and light. Engineered by Mutsuro Sasaki; completed 2001.', ['cur', 'sasaki2002', 'pritzkerBio']],
    ],
    legend: true,
    update(dt) { st.cur += (st.explode - st.cur) * Math.min(1, dt * 4); storeys.forEach((s, k) => { s.position.y = k * st.cur * 1.2; }); skin.visible = st.skin && st.cur < 0.05; },
  };
}

// ---------------------------------------------------------------- SERPENTINE PAVILION (2002)
const SERP = { A: { t: 0.5, iter: 5, solid: 0.55, seed: 7, rep: 1 }, B: { t: 0.3, iter: 8, solid: 0.42, seed: 21, rep: 1 } };
function serpentine() {
  const S = 6.4, H = 2.3, base = 0.3;
  const p = { ...SERP.A }; let active = 'A', analysis = false, rule = false;
  const solidMat = M(0xf7f7f5, { roughness: 0.6, side: THREE.DoubleSide });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xd6e6ee, roughness: 0.05, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const barMat = M(0x55585e, { metalness: 0.6, roughness: 0.5 }), ruleMat = M(0x55585e, { metalness: 0.6, roughness: 0.5 });
  const pl = mesh(new THREE.BoxGeometry(S + 1.4, base, S + 1.4).translate(0, base / 2, 0), M(0xe6e2da), false);
  const solids = new THREE.Group(), voids = new THREE.Group(), lines = new THREE.Group();
  const stats = { total: 0, solid: 0 };
  const faces = () => { const x0 = -S / 2, z0 = -S / 2, top = base + H; return [
    { w: S, h: S, roof: true, f: (u, v) => V(x0 + u, top, z0 + v) }, { w: S, h: H, f: (u, v) => V(x0 + u, base + v, z0 + S) },
    { w: S, h: H, f: (u, v) => V(x0 + S - u, base + v, z0) }, { w: S, h: H, f: (u, v) => V(x0 + S, base + v, z0 + S - u) }, { w: S, h: H, f: (u, v) => V(x0, base + v, z0 + u) }]; };
  function rebuild() {
    for (const grp of [solids, voids, lines]) for (const c of [...grp.children]) { c.geometry.dispose(); grp.remove(c); }
    const rand = rng(p.seed * 977 + Math.round(p.t * 1000) + p.iter * 31), sp = [], gp = [], bars = [], rbars = [];
    const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    stats.total = 0; stats.solid = 0;
    for (const face of faces()) {
      const nu = p.rep, nv = face.roof ? p.rep : 1, cw = face.w / nu, ch = face.h / nv, tris = [], quads = [];
      for (let cu = 0; cu < nu; cu++) for (let cv = 0; cv < nv; cv++) {
        let Q = [[cu * cw, cv * ch], [(cu + 1) * cw, cv * ch], [(cu + 1) * cw, (cv + 1) * ch], [cu * cw, (cv + 1) * ch]];
        if ((cu + cv) % 2) Q = [Q[1], Q[2], Q[3], Q[0]];
        quads.push(Q);
        for (let k = 0; k < p.iter; k++) { const N = Q.map((q, i) => lerp2(q, Q[(i + 1) % 4], p.t)); for (let i = 0; i < 4; i++) tris.push([N[i], Q[(i + 1) % 4], N[(i + 1) % 4]]); Q = N; quads.push(Q); }
        tris.push([Q[0], Q[1], Q[2]], [Q[0], Q[2], Q[3]]);
      }
      for (const tri of tris) { stats.total++; const solid = rand() < p.solid; if (solid) stats.solid++;
        const c = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3];
        for (const q of tri) (solid ? sp : gp).push(...face.f(c[0] + (q[0] - c[0]) * 0.985, c[1] + (q[1] - c[1]) * 0.985).toArray()); }
      for (const q of quads) for (let i = 0; i < 4; i++) (face.roof ? rbars : bars).push(beamGeo(face.f(...q[i]), face.f(...q[(i + 1) % 4]), 0.03, 0.03));
    }
    const mk = (arr, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return mesh(g, mat); };
    solids.add(mk(sp, solidMat)); voids.add(mk(gp, glassMat)); lines.add(mesh(merge(bars), barMat), mesh(merge(rbars), ruleMat));
  }
  const paint = () => {
    solidMat.color.set(analysis ? 0x2d2f33 : 0xf7f7f5); glassMat.color.set(analysis ? 0x8fc0e0 : 0xd6e6ee);
    ruleMat.color.set(rule ? ACCENT : 0x55585e); ruleMat.emissive.set(rule ? 0x1d4a6b : 0);
  };
  rebuild();
  const preset = (k) => ({ label: k, active: () => active === k, onClick: () => { active = k; Object.assign(p, SERP[k]); rebuild(); return true; } });
  const sl = (label, key, min, max, step, fmt) => ({ type: 'slider', label, min, max, step, fmt, get: () => p[key], set: v => { p[key] = v; active = 'custom'; rebuild(); } });
  return {
    group: group(pl, solids, voids, lines), title: 'Serpentine Gallery Pavilion', sub: '2002 · Kensington Gardens, London', infoId: 'serpentine', size: 10,
    view: { target: [0, 1.3, 0], dist: 12.5, polar: 60, az: 225 },
    layers: [{ label: 'Solid panels', obj: solids }, { label: 'Glazed (open) panels', obj: voids }, { label: 'Structural lines', obj: lines }],
    controls: [
      { type: 'buttons', label: 'Compare configurations', items: [preset('A'), preset('B')] },
      sl('Pattern density (iterations)', 'iter', 2, 10, 1, v => v),
      sl('Inscription ratio t (rotation of the rule)', 't', 0.15, 0.5, 0.01, v => v.toFixed(2)),
      sl('Pattern repetition', 'rep', 1, 3, 1, v => v === 1 ? 'one field' : `${v} × ${v}`),
      sl('Solid : void ratio', 'solid', 0, 1, 0.01, v => Math.round(v * 100) + '% solid'),
      { type: 'slider', label: 'Transparency of open panels', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%', get: () => 1 - glassMat.opacity / 0.9, set: v => { glassMat.opacity = 0.9 * (1 - v); } },
      { type: 'toggle', label: 'Solid / void analysis colours', get: () => analysis, set: v => { analysis = v; paint(); } },
      { type: 'toggle', label: 'Highlight the generating rule (roof)', get: () => rule, set: v => { rule = v; paint(); } },
      { type: 'html', html: () => `<p class="ex-hint">${stats.total} panels · ${stats.solid} solid · ${stats.total - stats.solid} open (${Math.round(stats.solid / stats.total * 100)}% solid).</p>` },
    ],
    notes: [{ p: [0, 2.9, 0], t: 'Roof: the rule — a square inscribed, rotated, repeated' }, { p: [3.5, 1.4, 3.3], t: 'Lines continue from roof to walls' }, { p: [-3.4, 1.2, 3.3], t: 'Solid or glazed field' }],
    about: [
      ['Concept', 'A temporary pavilion (2002) by Toyo Ito and Cecil Balmond with Arup. Its seemingly random lines derive from an algorithm of a cube that expanded as it rotated.', ['archdaily2013serp', 'serpentineOfficial']],
      ['What to explore', 'Change the density and the inscription ratio to see how one rule produces very different fields. The solid : void slider shows the relationship between enclosure and light.', ['cur']],
      ['Honesty of the model', 'The rule used here (nested inscribed quadrilaterals) is a simplified interpretation of the published principle. It does not reproduce the original algorithm or the real pattern.', ['cur']],
      ['Significance', 'The intersecting lines form triangles and trapezoids, transparent or translucent. Form emerges from a process rather than a composition.', ['archdaily2013serp', 'cur']],
    ],
  };
}

// ---------------------------------------------------------------- TOWER OF WINDS (1986)
function towerOfWinds(ctx = {}) {
  const H = 7.2, base = 0.3, rx = 1.7, rz = 1.25;
  const perf = perforationTexture(); perf.wrapS = perf.wrapT = THREE.RepeatWrapping; perf.repeat.set(34, 40);
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc7ccd2, metalness: 0.9, roughness: 0.35, alphaMap: perf, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const skin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, H, 72, 1, true), skinMat); skin.scale.set(rx, 1, rz); skin.position.y = base + H / 2;
  const plinth = mesh(new THREE.CylinderGeometry(2.6, 2.7, base, 64).translate(0, base / 2, 0).scale(1, 1, 0.8), M(0x2a2b2e), false);
  // structure: square core + repeated ring levels on lateral columns, triangulated
  const fr = [], NL = 9, NC = 10;
  fr.push(new THREE.BoxGeometry(0.7, H, 0.7).translate(0, base + H / 2, 0));
  const ep = (i, y) => { const a = i / NC * Math.PI * 2; return V(Math.cos(a) * rx * 0.9, y, Math.sin(a) * rz * 0.9); };
  for (let l = 0; l <= NL; l++) { const y = base + l * H / NL; for (let i = 0; i < NC; i++) { fr.push(barGeo(ep(i, y), ep(i + 1, y), 0.035, 5)); if (l < NL) { const y2 = base + (l + 1) * H / NL; fr.push(barGeo(ep(i, y), ep(i, y2), 0.03, 5), barGeo(ep(i, y), ep(i + 1, y2), 0.02, 4)); } }
    if (l % 3 === 0) for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) fr.push(barGeo(V(x * 0.35, y, z * 0.35), ep(Math.round(Math.atan2(z, x) / (Math.PI * 2) * NC + NC) % NC, y), 0.025, 4)); }
  const frame = mesh(merge(fr), M(0x4a4d52, { metalness: 0.6, roughness: 0.45 }));
  // light system: 12 neon rings (wind), lamps (noise), 30 floodlights
  const rings = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 72), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); m.rotation.x = Math.PI / 2; m.scale.set(rx * 0.95, rz * 0.95, 1); m.position.y = base + 0.3 + (i + 0.5) * (H - 0.6) / 12; return m; });
  const N = 1300, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2; pos.set([Math.cos(a) * rx * 0.86, base + 0.2 + Math.random() * (H - 0.4), Math.sin(a) * rz * 0.86], i * 3); seed[i] = Math.random() * 100; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const lamps = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.07, vertexColors: true, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  const floodMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const floods = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2; const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), floodMat); f.position.set(Math.cos(a) * rx * 1.25, base + 0.05, Math.sin(a) * rz * 1.25); return f; });
  const glow = new THREE.PointLight(0x9fc4e8, 0, 14, 1.4); glow.position.y = base + 2.5;
  const lights = group(rings, lamps, floods, glow);
  // the environment: own simulation, or the museum's tower (so sound and installation stay in sync)
  const own = { wind: 0.55, sound: 0.45, atmos: 0.9 }, lvl = { wind: 0, sound: 0 };
  const P_ = () => ctx.tower?.p ?? own;
  const sl = (label, key, fmt) => ({ type: 'slider', label, min: 0, max: 1, step: 0.01, fmt, get: () => P_()[key], set: v => { P_()[key] = v; if (key === 'atmos' && ctx.tower) ctx.tower.manualAtmos = true; } });
  const m = {
    group: group(plinth, skin, frame, lights), title: 'Tower of Winds', sub: '1986 · Yokohama', infoId: 'winds', size: 9, dark: true,
    view: { target: [0, 3.6, 0], dist: 14, polar: 76, az: 200 },
    layers: [{ label: 'Perforated aluminium skin', obj: skin }, { label: 'Structure: core and triangulated frame', obj: frame }, { label: 'Light system (rings, lamps, floodlights)', obj: lights }],
    controls: [
      sl('Wind → 12 neon rings', 'wind', v => Math.round(v * 100) + '%'),
      sl('Urban noise → 1,280 lamps & floodlights', 'sound', v => Math.round(v * 100) + '%'),
      sl('Responsive lighting (day → night)', 'atmos', v => v < 0.35 ? 'day' : v < 0.7 ? 'dusk' : 'night'),
      { type: 'html', html: () => `<div class="ex-meter"><span>wind</span><i style="width:${Math.round(lvl.wind * 80)}%"></i></div><div class="ex-meter"><span>noise</span><i style="width:${Math.round(lvl.sound * 80)}%"></i></div><p class="ex-hint">${ctx.tower ? 'Linked to the installation in Gallery 04A: with sound on you hear the wind, city noise and electronic tones change with the sliders.' : ''}</p>`, live: true },
    ],
    notes: [{ p: [rx + 0.2, 6.5, 0], t: 'Perforated aluminium skin — reflects the city by day' }, { p: [0, H + 0.6, 0], t: 'Square core (existing service tower)' }, { p: [-rx - 0.2, 4.0, 0], t: '12 neon rings — follow the wind' }, { p: [0, 0.7, rz + 0.6], t: '30 floodlights at the base' }],
    about: [
      ['Concept', 'Ito wrapped a tower of water tanks for an underground mall near Yokohama Station in a 21 m high skin of perforated aluminium (1986).', ['naja2013']],
      ['What to explore', 'Raise the wind and the neon rings pulse faster; raise the urban noise and the lamps flicker more densely. Hide the skin to see the core and the repeated frame drawn in Fig. 8.', ['cur']],
      ['Environment as input', 'Two computers sensing wind and noise levels powered 1,280 lamps, 12 neon rings and 30 floodlights. The behaviour in this model is simulated, not the original programme.', ['naja2013', 'cur']],
      ['Significance', 'Architecture as an interface between invisible urban flows and human perception. Edwin Guth Memorial Award of Excellence, 1987.', ['cur', 'ito2011', 'naja2013']],
    ],
    update(dt, t) {
      const p = P_();
      if (ctx.tower) { lvl.wind = ctx.tower.level.wind; lvl.sound = ctx.tower.level.sound; }
      else { lvl.wind = p.wind * (0.6 + 0.25 * Math.sin(t * 0.7) + 0.15 * Math.sin(t * 2.3)); lvl.sound = p.sound * (0.55 + 0.3 * Math.sin(t * 3.7) * Math.sin(t * 1.1 + 2) + 0.15 * Math.sin(t * 11.3)); }
      const night = p.atmos, speed = 1 + lvl.wind * 6;
      rings.forEach((r, i) => { const w = 0.5 + 0.5 * Math.sin(t * speed - i * 0.55); const b = night * (0.08 + lvl.wind * w * 1.2); r.material.color.setRGB(b * 0.85, b * 0.95, b * 1.2); });
      const s = lvl.sound * night;
      for (let i = 0; i < N; i++) { const k = seed[i]; const f = Math.max(0, Math.sin(t * (3 + (k % 7)) + k) * 0.5 + 0.5 - (1 - s) * 0.8) * s * 2.4; col[i * 3] = f; col[i * 3 + 1] = f * (0.75 + (k % 3) * 0.1); col[i * 3 + 2] = f * 0.55; }
      pg.attributes.color.needsUpdate = true;
      floodMat.color.setScalar(night * (0.35 + lvl.sound * 0.6) * 1.4);
      glow.intensity = night * (3 + lvl.wind * 14 + s * 10);
      skinMat.color.setScalar(0.45 + (1 - night) * 0.45); skinMat.opacity = 0.97 - night * 0.6;
      m.night = night;
    },
  };
  return m;
}

// ---------------------------------------------------------------- TAMA ART UNIVERSITY LIBRARY (2007)
function tama() {
  // two families of gently curving grid lines; arches span between their intersections
  const zA = [-5.6, -3.5, -1.6, 0.9, 3.0, 5.4], xB = [-8.4, -6.0, -2.6, -0.4, 2.9, 5.0, 8.2];
  const fz = (i, x) => zA[i] + 0.55 * Math.sin(x * 0.32 + i * 1.7);
  const fx = (j, z) => xB[j] + 0.5 * Math.sin(z * 0.38 + j * 2.1);
  const node = (i, j) => { let x = xB[j], z = zA[i]; for (let k = 0; k < 12; k++) { z = fz(i, x); x = fx(j, z); } return [x, z]; };
  const slope = (x) => 0.06 * (x + 8.6);              // the ground floor follows the slope of the site
  const TOP = 4.6, PW = 0.34, T = 0.2;
  const spans = [];
  const archSeg = (a, b) => {
    const [x0, z0] = a, [x1, z1] = b, L = Math.hypot(x1 - x0, z1 - z0), y0 = slope((x0 + x1) / 2), open = L - PW, r = open / 2, spring = Math.max(y0 + 0.4, TOP - 0.55 - r);
    const s = new THREE.Shape(); s.moveTo(0, y0); s.lineTo(L, y0); s.lineTo(L, TOP); s.lineTo(0, TOP); s.closePath();
    const h = new THREE.Path(); h.moveTo(PW / 2, y0); h.lineTo(PW / 2, spring); h.absarc(L / 2, spring, r, Math.PI, 0, true); h.lineTo(L - PW / 2, y0); h.closePath(); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 18 }); g.translate(0, 0, -T / 2);
    g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); g.translate(x0, 0, z0); spans.push(L); return { g, L };
  };
  const segs = [];
  for (let i = 0; i < zA.length; i++) for (let j = 0; j < xB.length - 1; j++) segs.push(archSeg(node(i, j), node(i, j + 1)));
  for (let j = 0; j < xB.length; j++) for (let i = 0; i < zA.length - 1; i++) segs.push(archSeg(node(i, j), node(i + 1, j)));
  const archMat = M(0xeeebe4, { roughness: 0.8 });
  const rhythmMats = [0x2f4f66, 0x4d7898, 0x86aac4, 0xc9dbe7].map(c => M(c, { roughness: 0.8 }));
  const minL = Math.min(...spans), maxL = Math.max(...spans);
  const archMeshes = segs.map(({ g, L }) => { const m = mesh(g, archMat); m.userData.k = Math.min(3, Math.floor((L - minL) / (maxL - minL + 1e-6) * 4)); return m; });
  const arches = group(archMeshes);
  // sloping ground floor, upper floor slab, glazed perimeter
  const W = 18.6, D = 13.4;
  const fg = new THREE.PlaneGeometry(W, D, 20, 2); fg.rotateX(-Math.PI / 2); const fpa = fg.attributes.position; for (let i = 0; i < fpa.count; i++) fpa.setY(i, slope(fpa.getX(i)) - 0.02); fg.computeVertexNormals();
  const floor = mesh(fg, M(0xcbc4b6, { roughness: 0.9 }), false);
  const slab = group(mesh(new THREE.BoxGeometry(W, 0.25, D).translate(0, TOP + 0.12, 0), M(0xf2f0eb)), mesh(new THREE.BoxGeometry(W, 0.6, D).translate(0, TOP + 2.2, 0), M(0xf2f0eb, { transparent: true, opacity: 0.35 })));
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0ea, transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const facade = group([[W, 0, D / 2, 0], [W, 0, -D / 2, 0], [D, W / 2, 0, Math.PI / 2], [D, -W / 2, 0, Math.PI / 2]].map(([w, x, z, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, TOP), glass); p.position.set(x, TOP / 2 + 0.2, z); p.rotation.y = ry; return p; }));
  // circulation: a meandering walk through the arches
  const pts = [[-9.6, 0.4], [-7.2, -0.6], [-4.4, -2.5], [-1.4, -0.4], [1.4, 1.9], [4.0, 0], [6.6, -2.3], [9.6, -1.2]].map(([x, z]) => V(x, slope(x) + 0.3, z));
  const circ = flowDots(new THREE.CatmullRomCurve3(pts), 7, 0xd97c3a, 0.13);
  const sky = group([[-5, -2], [3, 3.6], [6, -4]].map(([x, z]) => lightPool(x, slope(x) + 0.05, z, 1.8, 0xfff3dc, 0.5)));
  let rhythm = false;
  const g = group(floor, arches, slab, facade, circ, sky);
  return {
    group: g, title: 'Tama Art University Library', sub: '2007 · Hachiōji, Tokyo', infoId: 'tama', size: 20,
    view: { target: [0, 1.8, 0], dist: 21, polar: 58, az: 200 },
    layers: [{ label: 'Arches (structure)', obj: arches }, { label: 'Upper floor slab', obj: slab }, { label: 'Glazed arched facade', obj: facade }, { label: 'Sloping ground floor', obj: floor }, { label: 'Circulation through the arches', obj: circ }],
    controls: [
      { type: 'toggle', label: 'Spatial rhythm: colour arches by span', get: () => rhythm, set: v => { rhythm = v; archMeshes.forEach(m => { m.material = v ? rhythmMats[m.userData.k] : archMat; }); } },
      { type: 'html', html: () => rhythm ? `<div class="ex-legend"><span><i style="background:#2f4f66"></i>narrow spans</span><span><i style="background:#86aac4"></i>wider spans</span><span><i style="background:#c9dbe7"></i>widest spans</span></div><p class="ex-hint">Model spans ${minL.toFixed(1)}–${maxL.toFixed(1)} units. In the building they are widely reported as approx. 1.8 m to 16 m.</p>` : '' },
    ],
    notes: [{ p: [-6, 4.9, -5.6], t: 'Arches on curving grid lines' }, { p: [8.5, 1.2, 6.6], t: 'Floor follows the slope of the site' }, { p: [0, 5.2, 6.8], t: 'Glazed arched facade to the campus' }, { p: [-1.4, 1.0, -0.4], t: 'Space flows through the arches' }],
    about: [
      ['Concept', 'Instead of rooms and columns, a field of arches — steel plate covered with concrete, spans 1.8 to 16 m — carries the library. The ground floor follows the natural slope of the site.', ['arch2o', 'pollock2008']],
      ['What to explore', 'Hide the slab and facade to read the structural field from above. Colour the arches by span to see the spatial rhythm; follow the circulation between the arches.', ['cur']],
      ['Continuity', 'Without partitions, space flows freely and continues into the campus through the glazed arches. Caves, not compression structures, inspired the design.', ['pollock2008', 'cur']],
      ['Honesty of the model', 'A conceptual interpretation of the principle: the grid, spans and proportions are simplified, not the building\'s actual geometry.', ['cur']],
    ],
  };
}

const BUILDERS = { whiteU, silverHut, sendai, serpentine, tower: towerOfWinds, tama };
export const MODEL_KEYS = Object.keys(BUILDERS);
export function buildModel(key, ctx) {
  const m = BUILDERS[key](ctx);
  m.key = key;
  m.update ??= () => {};
  const flows = []; m.group.traverse(o => { if (o.userData.update) flows.push(o); });
  const own = m.update; m.update = (dt, t) => { own(dt, t); flows.forEach(f => f.userData.update(t)); };
  return m;
}
