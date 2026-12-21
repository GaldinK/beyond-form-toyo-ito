// =====================================================================
// GALLERY 03 — Conceptual pavilion: geometry from a rule.
// Rule used here (simplified, educational): on every face, a quadrilateral
// is repeatedly inscribed by taking points at ratio t along its edges.
// The corner triangles between successive quadrilaterals become solid or
// glazed panels. Inspired by the published principle of the Serpentine
// Pavilion 2002 (Ito / Balmond) — it does NOT reproduce that algorithm.
// =====================================================================
import * as THREE from 'three';
import { beamGeo, merge, rng } from './geom.js';

export const PRESETS = {
  A: { t: 0.5, iter: 5, solid: 0.55, seed: 7, rep: 1, name: 'A — regular (t = 0.5, 45° rotation)' },
  B: { t: 0.3, iter: 8, solid: 0.42, seed: 21, rep: 1, name: 'B — spiralling (t = 0.30, dense)' },
};

export class Pavilion {
  constructor(scene, builder, mats, cx, cz) {
    this.cx = cx; this.cz = cz; this.S = 7.2; this.H = 2.4; this.base = 0.35;
    this.p = { ...PRESETS.A, az: 225, el: 62 };
    this.active = 'A';
    this.group = new THREE.Group(); scene.add(this.group);
    this.solidMat = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.6, side: THREE.DoubleSide });
    this.glassMat = new THREE.MeshStandardMaterial({ color: 0xd6e6ee, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
    this.barMat = new THREE.MeshStandardMaterial({ color: 0x55585e, roughness: 0.5, metalness: 0.6 });

    // plinth
    const pl = new THREE.Mesh(new THREE.BoxGeometry(this.S + 1.2, this.base, this.S + 1.2), mats.plinth);
    pl.position.set(cx, this.base / 2, cz); pl.receiveShadow = true; scene.add(pl);
    builder.addRect(cx - this.S / 2 - 0.6, cz - this.S / 2 - 0.6, cx + this.S / 2 + 0.6, cz + this.S / 2 + 0.6);

    // artificial "sun": the only shadow-casting light in the museum
    this.sun = new THREE.SpotLight(0xfff1dc, 260, 26, 0.62, 0.45, 1.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 22;
    this.sun.target.position.set(cx, 0, cz);
    scene.add(this.sun, this.sun.target);
    this.rebuild();
  }

  // face definitions: map (u,v) on a w×h rectangle to world
  faces() {
    const { S, H, base, cx, cz } = this, x0 = cx - S / 2, z0 = cz - S / 2, top = base + H;
    return [
      { w: S, h: S, f: (u, v) => new THREE.Vector3(x0 + u, top, z0 + v) },              // roof
      { w: S, h: H, f: (u, v) => new THREE.Vector3(x0 + u, base + v, z0 + S) },         // south
      { w: S, h: H, f: (u, v) => new THREE.Vector3(x0 + S - u, base + v, z0) },         // north
      { w: S, h: H, f: (u, v) => new THREE.Vector3(x0 + S, base + v, z0 + S - u) },     // east
      { w: S, h: H, f: (u, v) => new THREE.Vector3(x0, base + v, z0 + u) },             // west
    ];
  }

  rebuild() {
    for (const c of [...this.group.children]) { c.geometry.dispose(); this.group.remove(c); }
    const { t, iter, solid, seed } = this.p;
    const rand = rng(seed * 977 + Math.round(t * 1000) + iter * 31);
    const solidPos = [], glassPos = [], bars = [];
    const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    let solidCount = 0, total = 0;
    const rep = this.p.rep ?? 1;
    for (const face of this.faces()) {
      // pattern repetition: the rule is applied in rep × rep cells (walls: rep × 1)
      const nu = rep, nv = face.h === face.w ? rep : 1, cw = face.w / nu, ch = face.h / nv;
      const tris = [], quads = [];
      for (let cu = 0; cu < nu; cu++) for (let cv = 0; cv < nv; cv++) {
      const u0 = cu * cw, v0 = cv * ch;
      let Q = [[u0, v0], [u0 + cw, v0], [u0 + cw, v0 + ch], [u0, v0 + ch]];
      if ((cu + cv) % 2 === 1) Q = [Q[1], Q[2], Q[3], Q[0]];          // alternate cells spiral the other way round
      quads.push(Q);
      for (let k = 0; k < iter; k++) {
        const N = Q.map((p, i) => lerp2(p, Q[(i + 1) % 4], t));
        for (let i = 0; i < 4; i++) tris.push([N[i], Q[(i + 1) % 4], N[(i + 1) % 4]]);
        Q = N; quads.push(Q);
      }
      tris.push([Q[0], Q[1], Q[2]], [Q[0], Q[2], Q[3]]);
      }
      for (const tri of tris) {
        total++;
        const isSolid = rand() < solid; if (isSolid) solidCount++;
        const cxp = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cyp = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        const target = isSolid ? solidPos : glassPos;
        for (const p of tri) {
          const k = 0.985; // shrink for panel joints
          const v = face.f(cxp + (p[0] - cxp) * k, cyp + (p[1] - cyp) * k);
          target.push(v.x, v.y, v.z);
        }
      }
      for (const q of quads) for (let i = 0; i < 4; i++) bars.push(beamGeo(face.f(...q[i]), face.f(...q[(i + 1) % 4]), 0.032, 0.032));
    }
    const mk = (arr, mat, cast) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = cast; this.group.add(m);
    };
    mk(solidPos, this.solidMat, true);
    mk(glassPos, this.glassMat, false);
    const bm = new THREE.Mesh(merge(bars), this.barMat); bm.castShadow = true; this.group.add(bm);
    this.stats = { total, solid: solidCount };
    this.placeSun();
  }

  placeSun() {
    const az = this.p.az * Math.PI / 180, el = this.p.el * Math.PI / 180, d = 6.2;
    this.sun.position.set(this.cx + Math.cos(az) * Math.cos(el) * d, this.base + Math.sin(el) * d, this.cz + Math.sin(az) * Math.cos(el) * d);
  }

  setPreset(k) { this.active = k; Object.assign(this.p, PRESETS[k]); this.rebuild(); }

  update() {}

  controls() {
    const p = this.p, self = this;
    const sl = (label, key, min, max, step, fmt, rebuild = true) => ({ type: 'slider', label, min, max, step, fmt,
      get: () => p[key], set: (v) => { p[key] = v; self.active = 'custom'; rebuild ? self.rebuild() : self.placeSun(); } });
    return {
      title: 'Geometry from a Rule',
      note: 'Simplified rule: nested inscribed quadrilaterals at ratio t. Inspired by the principle described for the Serpentine Pavilion 2002 (Ito / Balmond) — it does not reproduce the original algorithm.',
      controls: [
        { type: 'buttons', label: 'Compare configurations', items: [
          { label: 'A', active: () => self.active === 'A', onClick: () => { self.setPreset('A'); return true; } },
          { label: 'B', active: () => self.active === 'B', onClick: () => { self.setPreset('B'); return true; } },
        ] },
        sl('Pattern density (iterations)', 'iter', 2, 10, 1, v => v),
        sl('Inscription ratio t', 't', 0.15, 0.5, 0.01, v => v.toFixed(2)),
        sl('Pattern repetition (cells per face)', 'rep', 1, 3, 1, v => v === 1 ? 'one field' : `${v} × ${v}`),
        sl('Solid : open panel ratio', 'solid', 0, 1, 0.01, v => Math.round(v * 100) + '% solid'),
        { type: 'slider', label: 'Transparency of open panels', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%',
          get: () => 1 - self.glassMat.opacity / 0.9, set: (v) => { self.glassMat.opacity = 0.9 * (1 - v); self.glassMat.depthWrite = v < 0.3; } },
        sl('Light — azimuth', 'az', 0, 360, 1, v => v + '°', false),
        sl('Light — elevation', 'el', 30, 85, 1, v => v + '°', false),
        { type: 'buttons', label: 'Panel pattern', items: [{ label: 'New random seed', onClick: () => { p.seed = Math.floor(Math.random() * 1000); self.active = 'custom'; self.rebuild(); return true; } }] },
        { type: 'html', html: () => `<p class="cp-hint">Configuration: <b>${self.active === 'custom' ? 'custom' : PRESETS[self.active].name}</b><br>${self.stats.total} panels · ${self.stats.solid} solid · ${self.stats.total - self.stats.solid} glazed.<br>Watch the shadow pattern on the plinth and floor: a denser rule and more solid panels produce a finer, darker field of light.</p>` },
      ],
    };
  }
}
