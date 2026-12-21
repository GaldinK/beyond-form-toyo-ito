// =====================================================================
// GALLERY 04 / ZONE A — Responsive miniature inspired by Tower of Winds
// (1986). Conceptual digital interpretation; behaviour is simulated.
// =====================================================================
import * as THREE from 'three';
import { perforationTexture } from './materials.js';

export class WindTower {
  constructor(scene, builder, mats, cx, cz) {
    this.cx = cx; this.cz = cz;
    this.p = { wind: 0.55, sound: 0.45, atmos: 0.85 };
    this.level = { wind: 0, sound: 0 };
    const H = 3.6, base = 0.25, rx = 0.95, rz = 0.7;
    this.H = H; this.base = base;
    const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g); this.group = g;

    // base
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, base, 48), mats.charcoal); b.scale.z = 0.78; b.position.y = base / 2; g.add(b);
    builder.addCircle(cx, cz, 1.45);

    // perforated aluminium skin
    const perf = perforationTexture(); perf.repeat.set(30, 26);
    this.skinMat = new THREE.MeshStandardMaterial({ color: 0xc7ccd2, metalness: 0.9, roughness: 0.35, alphaMap: perf, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const skin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, H, 64, 1, true), this.skinMat);
    skin.scale.set(rx, 1, rz); skin.position.y = base + H / 2; g.add(skin);
    // inner square core + triangulated frame hint
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.42, H, 0.42), mats.darkMetal); core.position.y = base + H / 2; g.add(core);

    // 12 neon rings
    this.rings = [];
    for (let i = 0; i < 12; i++) {
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true });
      const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 6, 64), m);
      r.rotation.x = Math.PI / 2; r.scale.set(rx * 0.86, rz * 0.86, 1);
      r.position.y = base + 0.15 + (i + 0.5) * (H - 0.3) / 12; g.add(r); this.rings.push(r);
    }
    // ~800 lamps on an inner surface
    const N = 800, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    this.lampSeed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, y = base + 0.1 + Math.random() * (H - 0.2);
      pos.set([Math.cos(a) * rx * 0.78, y, Math.sin(a) * rz * 0.78], i * 3);
      this.lampSeed[i] = Math.random() * 100;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.lampCol = col; this.lampGeo = pg;
    this.lamps = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(this.lamps);
    // 30 floodlights at the base (small emissive heads) + one real light
    this.floodMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * Math.PI * 2;
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.06), this.floodMat);
      f.position.set(Math.cos(a) * rx * 1.18, base + 0.03, Math.sin(a) * rz * 1.18); g.add(f);
    }
    this.glow = new THREE.PointLight(0x9fc4e8, 6, 9, 1.6); this.glow.position.set(0, base + 1.2, 0); g.add(this.glow);
    this.roomLight = new THREE.PointLight(0xdfe6ee, 8, 14, 1.5); this.roomLight.position.set(0, 5.2, 0); g.add(this.roomLight);
  }

  update(dt, t) {
    const p = this.p;
    // simulated environment: user setting × slow gusts
    const gust = 0.6 + 0.25 * Math.sin(t * 0.7) + 0.15 * Math.sin(t * 2.3 + 1.3) + 0.1 * Math.sin(t * 5.1);
    const noise = 0.55 + 0.3 * Math.sin(t * 3.7) * Math.sin(t * 1.1 + 2) + 0.15 * Math.sin(t * 11.3);
    this.level.wind = THREE.MathUtils.clamp(p.wind * gust, 0, 1.2);
    this.level.sound = THREE.MathUtils.clamp(p.sound * noise, 0, 1.2);
    const night = p.atmos;

    // rings: a wave travelling upward, speed and amplitude from wind
    const speed = 1 + this.level.wind * 6;
    this.rings.forEach((r, i) => {
      const w = 0.5 + 0.5 * Math.sin(t * speed - i * 0.55);
      const b = night * (0.08 + this.level.wind * w * 1.1);
      r.material.color.setRGB(b * 0.85, b * 0.95, b * 1.15);
    });
    // lamps: flicker proportional to sound
    const s = this.level.sound * night;
    for (let i = 0; i < this.lampSeed.length; i++) {
      const k = this.lampSeed[i];
      const f = Math.max(0, Math.sin(t * (3 + (k % 7)) + k) * 0.5 + 0.5 - (1 - s) * 0.8) * s * 2.2;
      this.lampCol[i * 3] = f * 1.0; this.lampCol[i * 3 + 1] = f * (0.75 + (k % 3) * 0.1); this.lampCol[i * 3 + 2] = f * 0.55;
    }
    this.lampGeo.attributes.color.needsUpdate = true;
    const fl = night * (0.35 + this.level.sound * 0.6);
    this.floodMat.color.setScalar(fl * 1.4);
    this.glow.intensity = night * (2 + this.level.wind * 8 + s * 6);
    // daylight ↔ night: room light and skin reflectivity
    this.roomLight.intensity = 2 + (1 - night) * 40;
    this.skinMat.color.setScalar(0.45 + (1 - night) * 0.4);
    this.skinMat.opacity = 0.95 - night * 0.62;   // by night the skin dissolves into light
  }

  controls() {
    const p = this.p;
    const sl = (label, key, fmt) => ({ type: 'slider', label, min: 0, max: 1, step: 0.01, fmt, get: () => p[key], set: (v) => { p[key] = v; if (key === 'atmos') this.manualAtmos = true; } });
    return {
      title: 'Wind · Sound · Light',
      note: 'Conceptual miniature inspired by Tower of Winds (1986). The original used computers reading wind and noise to drive 1,280 lamps, 12 neon rings and 30 floodlights. Here the environment is simulated.',
      controls: [
        sl('Wind intensity → neon rings', 'wind', v => Math.round(v * 100) + '%'),
        sl('Sound intensity → lamps & floodlights', 'sound', v => Math.round(v * 100) + '%'),
        sl('Illumination intensity (day → night)', 'atmos', v => v < 0.35 ? 'day' : v < 0.7 ? 'dusk' : 'night'),
        { type: 'html', html: '<p class="cp-hint">With sound on, stand close: the installation emits spatialised wind, city noise and soft electronic tones that follow the sliders. By day the tower is a quiet reflective cylinder; at night it becomes information. The museum\'s Day/Night switch also resets the illumination.</p>' },
      ],
    };
  }
}
