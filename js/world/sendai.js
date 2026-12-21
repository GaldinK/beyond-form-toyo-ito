// =====================================================================
// GALLERY 02 — Conceptual installation: PLATES · TUBES · SKIN
// An abstract educational model inspired by the structural principles
// of Sendai Mediatheque. NOT a replica of the building.
// =====================================================================
import * as THREE from 'three';
import { latticeTube, merge, labelSprite } from './geom.js';

export class SendaiModel {
  constructor(scene, builder, mats, cx, cz) {
    this.cx = cx; this.cz = cz;
    this.state = { highlight: false, skin: true, explode: 0, labels: false };
    this.explodeTarget = 0;
    this.root = new THREE.Group(); this.root.position.set(cx, 0, cz); scene.add(this.root);

    const S = 9, levels = [0.3, 1.95, 3.6, 5.25, 6.9];
    this.levels = levels;
    // tubes: local positions at bottom; lean = drift per storey
    const tubes = [
      { x: -2.6, z: -2.1, r: 0.95, lean: [0.12, 0.05] }, { x: 2.3, z: 2.4, r: 0.85, lean: [-0.08, 0.1] },
      { x: 2.9, z: -2.9, r: 0.45, lean: [-0.1, -0.04] }, { x: -3.1, z: 2.9, r: 0.42, lean: [0.06, -0.1] },
      { x: 0.1, z: -0.4, r: 0.55, lean: [0.1, 0.08] }, { x: 3.5, z: 0.3, r: 0.38, lean: [-0.06, 0.0] },
      { x: -0.6, z: 3.3, r: 0.4, lean: [0.0, -0.08] },
    ];
    const posAt = (t, k) => ({ x: t.x + t.lean[0] * k, z: t.z + t.lean[1] * k });

    this.tubeMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4, metalness: 0.3, emissive: 0x000000 });
    this.plateMat = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.55, transparent: true, opacity: 0.96 });
    this.edgeMat = new THREE.LineBasicMaterial({ color: 0x8a8f96 });
    this.storeys = [];

    for (let k = 0; k < levels.length; k++) {
      const grp = new THREE.Group(); this.root.add(grp); this.storeys.push(grp);
      // plate with holes for the tubes
      const shape = new THREE.Shape([[-S / 2, -S / 2], [S / 2, -S / 2], [S / 2, S / 2], [-S / 2, S / 2]].map(([x, y]) => new THREE.Vector2(x, y)));
      for (const t of tubes) {
        const p = posAt(t, k), hole = new THREE.Path(); hole.absarc(p.x, p.z, t.r + 0.1, 0, Math.PI * 2, true); shape.holes.push(hole);
      }
      const pg = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 24 });
      pg.rotateX(Math.PI / 2); pg.translate(0, levels[k], 0);
      const plate = new THREE.Mesh(pg, this.plateMat); plate.castShadow = false; grp.add(plate);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(pg, 30), this.edgeMat); grp.add(edges);
      // honeycomb rib hint: a light grid drawn under the plate
      if (k < levels.length - 1) {
        const tg = [];
        for (const t of tubes) {
          const a = posAt(t, k), b = posAt(t, k + 1);
          tg.push(latticeTube(a, b, levels[k], levels[k + 1] - 0.12, t.r, t.r, t.r > 0.7 ? 14 : 9, 0.55, t.r > 0.7 ? 0.03 : 0.022));
        }
        grp.add(new THREE.Mesh(merge(tg), this.tubeMat));
      }
    }
    // skin: glass box + mullions
    this.skin = new THREE.Group(); this.root.add(this.skin);
    const H = levels[levels.length - 1] - levels[0];
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0ea, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(S, H), glass);
      const a = i * Math.PI / 2; p.position.set(Math.sin(a) * S / 2, levels[0] + H / 2, Math.cos(a) * S / 2); p.rotation.y = a; this.skin.add(p);
    }
    const mull = [];
    for (let i = 0; i <= 6; i++) {
      const f = -S / 2 + S * i / 6;
      for (const [x, z] of [[f, S / 2], [f, -S / 2], [S / 2, f], [-S / 2, f]]) {
        const g = new THREE.BoxGeometry(0.025, H, 0.025); g.translate(x, levels[0] + H / 2, z); mull.push(g);
      }
    }
    this.skin.add(new THREE.Mesh(merge(mull), mats.metal));

    // plinth (walk-around) + collision
    const pl = new THREE.Mesh(new THREE.BoxGeometry(S + 0.6, 0.3, S + 0.6), mats.plinth); pl.position.y = 0.15; this.root.add(pl);
    builder.addRect(cx - S / 2 - 0.3, cz - S / 2 - 0.3, cx + S / 2 + 0.3, cz + S / 2 + 0.3);

    // labels
    this.labels = new THREE.Group(); this.labels.visible = false; this.root.add(this.labels);
    const L1 = labelSprite('TUBE', 'structure + circulation + light + services'); L1.position.set(-2.6, 7.9, -2.1);
    const L2 = labelSprite('PLATE', 'thin steel honeycomb slab — free floor'); L2.position.set(4.4, 4.1, 4.8);
    const L3 = labelSprite('SKIN', 'glazed facade — encloses, does not carry'); L3.position.set(-4.9, 2.4, 4.9);
    this.labels.add(L1, L2, L3);
  }

  apply() {
    const s = this.state;
    this.tubeMat.color.set(s.highlight ? 0x4d86b3 : 0xf2f2f0);
    this.tubeMat.emissive.set(s.highlight ? 0x1b4466 : 0x000000);
    this.plateMat.opacity = s.highlight ? 0.3 : 0.96;
    this.plateMat.depthWrite = !s.highlight;
    this.skin.visible = s.skin;
    this.labels.visible = s.labels;
    this.explodeTarget = s.explode ? 1 : 0;
  }

  update(dt) {
    const e = this.state.explode;
    const cur = this._e ?? 0, tgt = this.explodeTarget;
    this._e = cur + (tgt - cur) * Math.min(1, dt * 2.2);
    this.storeys.forEach((g, k) => { g.position.y = k * this._e * 1.1; });
    this.skin.scale.y = 1 + this._e * 0.0;
    this.skin.visible = this.state.skin && this._e < 0.05;
  }

  controls() {
    const s = this.state, self = this;
    const tog = (label, key) => ({ type: 'toggle', label, get: () => s[key], set: (v) => { s[key] = v; self.apply(); } });
    return {
      title: 'Plates · Tubes · Skin',
      note: 'Conceptual educational model inspired by the structure of Sendai Mediatheque (2001). Simplified: 5 plates, 7 tubes. Not a replica of the building.',
      controls: [
        tog('Highlight structural tubes', 'highlight'),
        tog('Show facade skin', 'skin'),
        tog('Exploded view (separate the floors)', 'explode'),
        tog('Inspect: show element labels', 'labels'),
        { type: 'html', html: '<p class="cp-hint">Observe how each tube continues through every floor, carrying load while also hosting movement, light and services. In the exploded view the plates separate and the tubes read as continuous vertical systems.</p>' },
      ],
    };
  }
}
