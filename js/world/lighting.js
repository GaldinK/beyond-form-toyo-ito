// =====================================================================
// LIGHTING MANAGER + DAY/NIGHT SYSTEM
// One value n (0 = day, 1 = night) eases over ~3 s and drives every
// light-related parameter in the scene. Night is NOT a dimmer: the exterior
// goes dark while the interior switches to a warm (≈3000 K) composition of
// spotlights, downlights, LED circulation strips and cove light, and the
// artwork washes get stronger so every exhibit stays legible.
// =====================================================================
import * as THREE from 'three';

const C = (h) => new THREE.Color(h);
const DAY = {
  fog: C(0xe4e8ea), fogNear: 70, fogFar: 420,
  hemiSky: C(0xeef2f6), hemiGround: C(0x9d968b), hemi: 0.55,
  sun: 1.1, sunCol: C(0xfff3e3), env: 0.32, exposure: 0.82,
  lens: C(0xfff4e2).multiplyScalar(1.25), led: C(0xfff1de).multiplyScalar(1.1), disc: C(0xffffff), glass: 0.16,
};
const NIGHT = {
  fog: C(0x0d121c), fogNear: 110, fogFar: 520,
  hemiSky: C(0x2a3550), hemiGround: C(0x1c1a18), hemi: 0.2,
  sun: 0.12, sunCol: C(0x9fb4d8), env: 0.2, exposure: 0.92,
  lens: C(0xfff0d8).multiplyScalar(2.2), led: C(0xffe6c4).multiplyScalar(1.5), disc: C(0x0e1626), glass: 0.26,
};
const WARM = C(0xffd9b0);   // ≈3000 K tint for artificial light at night

export class DayNight {
  constructor(world, scene, renderer) {
    this.w = world; this.scene = scene; this.renderer = renderer; this.lit = world.lit; this.mats = world.mats;
    this.n = 0; this.target = 0; this.listeners = [];
    this.apply(0);
  }
  get isNight() { return this.target >= 0.5; }
  set(night) {
    this.target = night ? 1 : 0;
    const t = this.lit.tower; if (t) t.manualAtmos = false;   // the tower follows the museum again
    this.listeners.forEach(f => f(night));
  }
  toggle() { this.set(!this.isNight); }
  onChange(f) { this.listeners.push(f); }

  update(dt) {
    if (this.n === this.target) return;
    const step = dt / 3.0;                                  // ~3 s transition
    this.n = this.target > this.n ? Math.min(this.target, this.n + step) : Math.max(this.target, this.n - step);
    this.apply(this.n);
  }

  apply(n) {
    const s = n * n * (3 - 2 * n);                           // smoothstep
    const L = this.lit, sc = this.scene, lerp = THREE.MathUtils.lerp;
    // sky, fog, exterior
    const a = L.sky.attr.array; for (let i = 0; i < a.length; i++) a[i] = lerp(L.sky.day[i], L.sky.night[i], s); L.sky.attr.needsUpdate = true;
    sc.fog.color.lerpColors(DAY.fog, NIGHT.fog, s); sc.fog.near = lerp(DAY.fogNear, NIGHT.fogNear, s); sc.fog.far = lerp(DAY.fogFar, NIGHT.fogFar, s);
    L.hemi.color.lerpColors(DAY.hemiSky, NIGHT.hemiSky, s); L.hemi.groundColor.lerpColors(DAY.hemiGround, NIGHT.hemiGround, s); L.hemi.intensity = lerp(DAY.hemi, NIGHT.hemi, s);
    L.sun.intensity = lerp(DAY.sun, NIGHT.sun, s); L.sun.color.lerpColors(DAY.sunCol, NIGHT.sunCol, s);
    sc.environmentIntensity = lerp(DAY.env, NIGHT.env, s);
    this.renderer.toneMappingExposure = lerp(DAY.exposure, NIGHT.exposure, s);
    L.city.setNight(s);
    // darker exterior surfaces (ground, garden, trees) — the environment map would otherwise keep them grey
    this._ext ??= ['paving', 'grass', 'gravel', 'leaves', 'trunk'].map(k => [this.mats[k], this.mats[k].color.clone()]);
    for (const [m, c] of this._ext) m.color.copy(c).multiplyScalar(1 - s * 0.82);
    // daylight elements fade out
    for (const m of L.skyDiscs) m.color.lerpColors(DAY.disc, NIGHT.disc, s);
    for (const d of L.dayWashes) d.mesh.material.opacity = d.base * (1 - s);
    if (L.shaft) L.shaft.material.opacity = 0.012 * (1 - s);
    this.mats.glass.opacity = lerp(DAY.glass, NIGHT.glass, s);
    // artificial light composition takes over
    this.mats.lens.color.lerpColors(DAY.lens, NIGHT.lens, s);
    this.mats.led.color.lerpColors(DAY.led, NIGHT.led, s);
    for (const d of L.artWashes) d.mesh.material.opacity = d.base * (1 + s * 1.25);
    for (const d of L.cones ?? []) d.mesh.material.opacity = d.base * (1 + s * 1.4);
    for (const p of L.points) { p.light.intensity = p.base * (1 + s * 0.35); p.light.color.copy(p.color).lerp(WARM, s * 0.5); }
    // installations
    if (L.pavilion) { L.pavilion.sun.intensity = lerp(260, 190, s); L.pavilion.sun.color.setHex(0xfff1dc).lerp(C(0xffdcb4), s); }
    if (L.tower && !L.tower.manualAtmos) L.tower.p.atmos = lerp(0.3, 0.9, s);
  }
}
