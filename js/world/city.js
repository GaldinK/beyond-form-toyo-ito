// =====================================================================
// URBAN ENVIRONMENT — a restrained, low-poly city around the museum.
// · ~260 building masses in three depth layers (low-rise near, mid-rise,
//   a few towers far away), all merged into ONE mesh (one draw call)
// · facades share one window-grid texture; UVs are scaled to each block's
//   real size so floors (3.4 m) and bays (3 m) stay consistent
// · night: a separate emissive map lights ~30 % of the windows; intensity is
//   driven by the Day/Night system (no real lights → cheap)
// · a soft "city glow" ring on the horizon for the night sky
// The museum occupies roughly x −46…42, z −62…30; the city keeps a clear
// band (≥ 35 m) around it so views through the glazing stay open.
// =====================================================================
import * as THREE from 'three';
import { rng } from './geom.js';

const FLOOR = 3.4, BAY = 3.0, TEX_FLOORS = 16, TEX_BAYS = 16;

function facadeTextures() {
  const S = 512, cw = S / TEX_BAYS, ch = S / TEX_FLOORS, r = rng(4242);
  const base = document.createElement('canvas'); base.width = base.height = S;
  const emis = document.createElement('canvas'); emis.width = emis.height = S;
  const b = base.getContext('2d'), e = emis.getContext('2d');
  b.fillStyle = '#d9d6cf'; b.fillRect(0, 0, S, S);
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  for (let i = 0; i < TEX_BAYS; i++) for (let j = 0; j < TEX_FLOORS; j++) {
    const x = i * cw + cw * 0.16, y = j * ch + ch * 0.22, w = cw * 0.68, h = ch * 0.56;
    b.fillStyle = `rgb(${92 + r() * 30},${102 + r() * 30},${112 + r() * 30})`; b.fillRect(x, y, w, h);   // glass, slightly varied
    if (r() < 0.3) {                                                                                         // lit at night
      const warm = r();
      e.fillStyle = warm < 0.75 ? `rgb(255,${200 + r() * 30},${140 + r() * 40})` : 'rgb(215,230,255)';
      e.globalAlpha = 0.55 + r() * 0.45; e.fillRect(x, y, w, h); e.globalAlpha = 1;
    }
  }
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  return { map: mk(base, true), emissiveMap: mk(emis, true) };
}

// box with UVs in "texture cells": u = metres / (BAY·TEX_BAYS), v = metres / (FLOOR·TEX_FLOORS)
function blockGeo(x, z, w, d, h, rot, r) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, nrm = g.attributes.normal;
  const ou = Math.floor(r() * TEX_BAYS) / TEX_BAYS, ov = Math.floor(r() * TEX_FLOORS) / TEX_FLOORS;
  for (let i = 0; i < uv.count; i++) {
    const ny = nrm.getY(i), nx = nrm.getX(i);
    if (Math.abs(ny) > 0.5) { uv.setXY(i, 0.0005, 0.0005); continue; }          // roofs: plain facade colour
    const span = Math.abs(nx) > 0.5 ? d : w;
    uv.setXY(i, ou + uv.getX(i) * span / (BAY * TEX_BAYS), ov + uv.getY(i) * h / (FLOOR * TEX_FLOORS));
  }
  g.rotateY(rot); g.translate(x, h / 2, z);
  return g.toNonIndexed();
}

export function buildCity(scene) {
  const r = rng(1986);
  const { map, emissiveMap } = facadeTextures();
  const mat = new THREE.MeshStandardMaterial({ color: 0xe7e3dc, map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.85, metalness: 0.05 });
  const geos = [];
  const clear = (x, z) => x > -120 && x < 115 && z > -140 && z < 105;   // keep the museum surroundings open (≥ 75 m)
  const cx = -2, cz = -16;
  // three rings: near low-rise, middle blocks, far skyline
  const rings = [
    { r0: 135, r1: 175, n: 130, h: [6, 15], w: [10, 22] },
    { r0: 175, r1: 220, n: 110, h: [14, 40], w: [14, 26] },
    { r0: 220, r1: 262, n: 80, h: [26, 85], w: [16, 30] },
  ];
  for (const ring of rings) {
    let placed = 0, tries = 0;
    while (placed < ring.n && tries++ < ring.n * 20) {
      const a = r() * Math.PI * 2, rad = ring.r0 + r() * (ring.r1 - ring.r0);
      const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
      if (clear(x, z)) continue;
      const w = ring.w[0] + r() * (ring.w[1] - ring.w[0]), d = ring.w[0] + r() * (ring.w[1] - ring.w[0]);
      let h = ring.h[0] + r() ** 1.8 * (ring.h[1] - ring.h[0]);
      if (r() < 0.05) h *= 1.6;                                  // a few selected towers
      const rot = Math.round(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.25;   // loosely gridded city
      geos.push(blockGeo(x, z, w, d, Math.round(h / FLOOR) * FLOOR + 0.6, rot, r));
      if (r() < 0.25) geos.push(blockGeo(x + (r() - 0.5) * w * 0.4, z + (r() - 0.5) * d * 0.4, w * 0.45, d * 0.45, Math.round(h * 1.3 / FLOOR) * FLOOR, rot, r)); // stepped roofline
      placed++;
    }
  }
  const city = new THREE.Mesh(mergeAll(geos), mat);
  city.name = 'city'; city.matrixAutoUpdate = false; city.updateMatrix();
  scene.add(city);

  // horizon glow for the night sky (an open cylinder with a vertical gradient)
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const g = c.getContext('2d'), grd = g.createLinearGradient(0, 128, 0, 0);
  grd.addColorStop(0, 'rgba(255,190,130,0.55)'); grd.addColorStop(0.35, 'rgba(160,140,170,0.18)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 4, 128);
  const glowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide, fog: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(305, 305, 110, 48, 1, true), glowMat);
  glow.position.set(cx, 40, cz); glow.renderOrder = -1; scene.add(glow);

  return {
    mesh: city, mat, glowMat,
    setNight(n) {   // 0 = day … 1 = night
      mat.emissiveIntensity = n * n * 1.35;
      mat.color.setRGB(0.91 - n * 0.72, 0.89 - n * 0.71, 0.86 - n * 0.66);
      glowMat.opacity = n * 0.9;
    },
  };
}

function mergeAll(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count; g.dispose();
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  m.computeBoundingSphere();
  return m;
}
