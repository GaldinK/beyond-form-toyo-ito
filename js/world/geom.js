// Small geometry helpers shared by installations
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const UP = new THREE.Vector3(0, 1, 0);

// thin cylinder ("bar") from a to b
export function barGeo(a, b, r = 0.03, seg = 5) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

// rectangular bar (box) from a to b
export function beamGeo(a, b, w = 0.05, h = 0.05) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.BoxGeometry(len, h, w);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

/**
 * Hyperboloid lattice of straight members between two circles — the
 * structural principle of a twisted lattice tube. Returns merged geometry.
 * c0/c1: centres {x,z} at heights y0/y1 (allows leaning tubes)
 */
export function latticeTube(c0, c1, y0, y1, r0, r1, n = 12, twist = 0.7, barR = 0.025, rings = true) {
  const geos = [];
  for (let dir = -1; dir <= 1; dir += 2) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      const p = new THREE.Vector3(c0.x + r0 * Math.cos(a), y0, c0.z + r0 * Math.sin(a));
      const q = new THREE.Vector3(c1.x + r1 * Math.cos(a + twist * dir), y1, c1.z + r1 * Math.sin(a + twist * dir));
      geos.push(barGeo(p, q, barR));
    }
  }
  if (rings) {
    for (const [c, y, r] of [[c0, y0, r0], [c1, y1, r1]]) {
      const t = new THREE.TorusGeometry(r, barR * 1.3, 4, 32);
      t.rotateX(Math.PI / 2); t.translate(c.x, y, c.z); geos.push(t);
    }
  }
  const m = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g));
  geos.forEach(g => g.dispose());
  return m;
}

export function merge(geos) {
  const m = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g));
  geos.forEach(g => g.dispose());
  return m;
}

// canvas-text sprite for labels
export function labelSprite(text, sub = '', scale = 1) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = I18N.hookCanvas(c.getContext('2d'));
  const paint = () => {
  g.clearRect(0, 0, 1024, 256); g.fillStyle = 'rgba(28,29,32,0.86)'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#8fb3cc'; g.fillRect(0, 0, 12, 256);
  g.fillStyle = '#fff'; g.font = '600 76px Inter, Arial, sans-serif'; g.textBaseline = 'top'; g.fillText(text, 48, 34);
  g.fillStyle = '#c9ccd1'; g.font = '400 46px Inter, Arial, sans-serif'; g.fillText(sub, 48, 140);
  };
  paint();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  I18N.onChange(() => { paint(); t.needsUpdate = true; });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  sp.scale.set(2.4 * scale, 0.6 * scale, 1); sp.renderOrder = 10;
  return sp;
}

// simple seeded PRNG
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
