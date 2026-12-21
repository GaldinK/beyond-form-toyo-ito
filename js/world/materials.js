// Shared, reusable materials (one instance each = fewer shader programs / state changes)
import * as THREE from 'three';

function noiseTexture(size = 512, base = 200, spread = 26, blotches = 60) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, size, size);
  for (let i = 0; i < blotches; i++) {           // soft cloudy variation
    const x = Math.random() * size, y = Math.random() * size, r = 30 + Math.random() * 110;
    const v = base + (Math.random() - 0.5) * spread;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(${v},${v},${v},0.35)`); grd.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const img = g.getImageData(0, 0, size, size);   // fine aggregate speckle
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function perforationTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#000';
  for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.45, 'rgba(255,255,255,0.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createMaterials() {
  const floorTex = noiseTexture(512, 190, 30, 90);
  floorTex.repeat.set(0.18, 0.18);
  const pavingTex = noiseTexture(256, 205, 20, 40);
  pavingTex.repeat.set(0.25, 0.25);

  const m = {
    wall:      new THREE.MeshStandardMaterial({ color: 0xefede8, roughness: 0.92 }),
    concrete:  new THREE.MeshStandardMaterial({ color: 0xd8d3ca, roughness: 0.88 }),
    arch:      new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.8 }),
    charcoal:  new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.85 }),
    ceiling:   new THREE.MeshStandardMaterial({ color: 0xf4f3f0, roughness: 0.95, side: THREE.DoubleSide }),
    ceilingDark: new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.95, side: THREE.DoubleSide }),
    floor:     new THREE.MeshStandardMaterial({ color: 0xbdb8b0, map: floorTex, roughness: 0.32, metalness: 0.0 }),
    floorDark: new THREE.MeshStandardMaterial({ color: 0x2b2c30, map: floorTex, roughness: 0.4 }),
    paving:    new THREE.MeshStandardMaterial({ color: 0xcdc8bd, map: pavingTex, roughness: 0.9 }),
    grass:     new THREE.MeshStandardMaterial({ color: 0x8c9e72, roughness: 1 }),
    gravel:    new THREE.MeshStandardMaterial({ color: 0xc9c4b8, roughness: 1 }),
    glass:     new THREE.MeshStandardMaterial({ color: 0xd8e6ee, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    frosted:   new THREE.MeshStandardMaterial({ color: 0xf2f5f6, roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
    metal:     new THREE.MeshStandardMaterial({ color: 0xb9bdc1, roughness: 0.35, metalness: 0.85 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.45, metalness: 0.7 }),
    white:     new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.6 }),
    plinth:    new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 0.7 }),
    wood:      new THREE.MeshStandardMaterial({ color: 0xb89c7c, roughness: 0.7 }),
    trunk:     new THREE.MeshStandardMaterial({ color: 0x6d6257, roughness: 1 }),
    leaves:    new THREE.MeshStandardMaterial({ color: 0x7f9a68, roughness: 1, flatShading: true }),
    panelEdge: new THREE.MeshStandardMaterial({ color: 0x2c2d30, roughness: 0.6 }),
    // light sources (colour driven by the Day/Night lighting manager)
    lens:      new THREE.MeshBasicMaterial({ color: 0xd9d2c4, side: THREE.DoubleSide }),   // spot / downlight lenses
    led:       new THREE.MeshBasicMaterial({ color: 0xe8e0d0, side: THREE.DoubleSide }),   // linear LED + cove strips
  };
  return m;
}
