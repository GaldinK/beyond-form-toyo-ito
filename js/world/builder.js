// =====================================================================
// BUILDER — turns plan-level instructions (wall lines, arcs, corridors,
// ceilings) into merged 3D geometry AND 2D collision data at the same
// time, so what you see is always what you collide with.
// Plan coordinates: x = east, z = south (metres). Angles in degrees,
// measured from +x toward +z (90° = south, -90° = north).
// =====================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const D2R = Math.PI / 180;
export const DOOR_H = 3.4;

export class Builder {
  constructor(scene, mats) {
    this.scene = scene; this.mats = mats;
    this.buckets = new Map();   // material key -> geometries (merged at finalize)
    this.segments = [];         // collision segments {x1,z1,x2,z2,t}
    this.circles = [];          // collision circles {x,z,r}
    this.mapLines = [];         // plan lines for the map {x1,z1,x2,z2,kind,t}
    this.overhead = [];         // elements above the plan cut (lintels, beams, skylights) for the drawn plan
    this.regions = [];          // walkable regions {id, poly}
    this.meshes = [];
  }

  addGeo(key, geo) {
    if (!this.buckets.has(key)) this.buckets.set(key, []);
    this.buckets.get(key).push(geo.index ? geo.toNonIndexed() : geo);
  }

  box(key, cx, cy, cz, sx, sy, sz, rotY = 0) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (rotY) g.rotateY(rotY);
    g.translate(cx, cy, cz);
    this.addGeo(key, g);
  }

  // one straight wall piece from (x1,z1) to (x2,z2), between heights y0..y1
  piece(x1, z1, x2, z2, y0, y1, t, key, collide = true, map = true) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    if (len < 0.005 || y1 <= y0) return;
    const g = new THREE.BoxGeometry(len, y1 - y0, t);
    g.rotateY(-Math.atan2(dz, dx));
    g.translate((x1 + x2) / 2, (y0 + y1) / 2, (z1 + z2) / 2);
    this.addGeo(key, g);
    if (collide && y0 < 2.0) this.segments.push({ x1, z1, x2, z2, t });
    if (map && y0 < 0.5) this.mapLines.push({ x1, z1, x2, z2, kind: key, t });
  }

  // straight wall with door gaps: gaps = [{at: distance from start, w, dh}]
  wallLine(x1, z1, x2, z2, o = {}) {
    const h = o.h ?? 5, t = o.t ?? 0.3, key = o.key ?? 'wall', gaps = (o.gaps ?? []).slice().sort((a, b) => a.at - b.at);
    const len = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / len, uz = (z2 - z1) / len;
    const P = (s) => [x1 + ux * s, z1 + uz * s];
    let s = 0;
    for (const g of gaps) {
      const a = g.at - g.w / 2, b = g.at + g.w / 2;
      this.piece(...P(s), ...P(a), 0, h, t, key);
      const dh = g.dh ?? DOOR_H;
      if (dh < h) this.piece(...P(a), ...P(b), dh, h, t, o.lintelKey ?? key, false);
      if (g.sill == null) this.overhead.push({ kind: 'opening', x1: P(a)[0], z1: P(a)[1], x2: P(b)[0], z2: P(b)[1], t });
      if (g.sill != null) this._window(P(a), P(b), g.sill, Math.min(dh, h), t, key);
      s = b;
    }
    this.piece(...P(s), ...P(len), 0, h, t, key);
    if (o.mullions) this._mullionsLine(x1, z1, x2, z2, h, o.mullions);
  }

  // glazed window in an opening: solid wall below the sill, glass pane, thin metal frame
  _window([ax, az], [bx, bz], sill, head, t, key) {
    if (sill > 0) this.piece(ax, az, bx, bz, 0, sill, t, key, true, false);
    else this.segments.push({ x1: ax, z1: az, x2: bx, z2: bz, t });   // full-height glass still blocks movement
    this.piece(ax, az, bx, bz, sill, head, 0.04, 'glass', false, false);
    this.piece(ax, az, bx, bz, sill, sill + 0.05, t + 0.04, 'metal', false, false);
    this.piece(ax, az, bx, bz, head - 0.05, head, t + 0.04, 'metal', false, false);
    this.mapLines.push({ x1: ax, z1: az, x2: bx, z2: bz, kind: sill > 1.6 ? 'highwindow' : 'window', t });
  }

  _mullionsLine(x1, z1, x2, z2, h, spacing) {
    const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(len / spacing));
    const rot = -Math.atan2(z2 - z1, x2 - x1);
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      this.box('metal', x1 + (x2 - x1) * f, h / 2, z1 + (z2 - z1) * f, 0.08, h, 0.16, rot);
    }
    // top and bottom rails
    this.piece(x1, z1, x2, z2, 0, 0.08, 0.18, 'metal', false, false);
    this.piece(x1, z1, x2, z2, h - 0.1, h, 0.18, 'metal', false, false);
  }

  // curved wall: centre, radius, from a0 to a1 (deg, a1 > a0), gaps = [{a, w, dh}]
  wallArc(cx, cz, r, a0, a1, o = {}) {
    const h = o.h ?? 5, t = o.t ?? 0.3, key = o.key ?? 'wall', step = o.step ?? 0.9;
    const gaps = (o.gaps ?? []).map(g => ({ s: g.a * D2R - g.w / 2 / r, e: g.a * D2R + g.w / 2 / r, dh: g.dh ?? DOOR_H, sill: g.sill })).sort((a, b) => a.s - b.s);
    const A0 = a0 * D2R, A1 = a1 * D2R;
    const intervals = [];
    let s = A0;
    for (const g of gaps) {
      if (g.e < A0 || g.s > A1) continue;
      intervals.push({ s, e: Math.max(s, g.s), solid: true });
      intervals.push({ s: Math.max(s, g.s), e: Math.min(A1, g.e), solid: false, dh: g.dh, sill: g.sill });
      s = Math.min(A1, g.e);
    }
    intervals.push({ s, e: A1, solid: true });
    const pt = (a) => [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    for (const iv of intervals) {
      if (iv.e - iv.s < 1e-4) continue;
      const n = Math.max(1, Math.ceil(r * (iv.e - iv.s) / step));
      for (let i = 0; i < n; i++) {
        const p = iv.s + (iv.e - iv.s) * i / n, q = iv.s + (iv.e - iv.s) * (i + 1) / n;
        // extend chords slightly so neighbouring pieces overlap (no cracks)
        const ext = 0.02 / r;
        const [ax, az] = pt(p - (i > 0 ? ext : 0)), [bx, bz] = pt(q + (i < n - 1 ? ext : 0));
        if (iv.solid) {
          this.piece(ax, az, bx, bz, 0, h, t, key);
          if (o.mullions) this.box('metal', ax, h / 2, az, 0.1, h, 0.1);
        } else {
          if (iv.dh < h) this.piece(ax, az, bx, bz, iv.dh, h, t, o.lintelKey ?? (key === 'glass' ? 'wall' : key), false);
          if (iv.sill == null) this.overhead.push({ kind: 'opening', x1: ax, z1: az, x2: bx, z2: bz, t });
          if (iv.sill != null) this._window([ax, az], [bx, bz], iv.sill, Math.min(iv.dh, h), t, key);
        }
      }
      if (iv.solid && o.mullions) {
        this.piece(...pt(iv.s), ...pt(iv.e), 0, 0.08, 0.18, 'metal', false, false);
      }
    }
  }

  // corridor between two points; returns its region polygon
  corridor(id, x1, z1, x2, z2, o = {}) {
    const w = o.w ?? 3.6, h = o.h ?? DOOR_H, t = o.t ?? 0.3, ext = o.ext ?? 0.5;
    const len = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / len, uz = (z2 - z1) / len;
    const nx = -uz, nz = ux, off = w / 2 + t / 2;
    const sx = x1 - ux * ext, sz = z1 - uz * ext, ex = x2 + ux * ext, ez = z2 + uz * ext;
    const L = o.leftKey ?? 'wall', R = o.rightKey ?? 'wall';
    this.wallLine(sx + nx * off, sz + nz * off, ex + nx * off, ez + nz * off, { h, t, key: L, mullions: L === 'glass' ? 2.4 : 0 });
    this.wallLine(sx - nx * off, sz - nz * off, ex - nx * off, ez - nz * off, { h, t, key: R, mullions: R === 'glass' ? 2.4 : 0 });
    // ceiling slab
    this.box(o.ceilKey ?? 'ceiling', (sx + ex) / 2, h + 0.15, (sz + ez) / 2, len + ext * 2, 0.3, w + t * 2, -Math.atan2(uz, ux));
    // linear LED circulation light recessed along the corridor ceiling
    if (len > 1.5) this.box('led', (sx + ex) / 2, h - 0.012, (sz + ez) / 2, len + ext * 2 - 0.6, 0.025, 0.09, -Math.atan2(uz, ux));
    const hw = w / 2 + 0.05;
    const e2 = ext + 0.4;
    const poly = [
      [x1 - ux * e2 + nx * hw, z1 - uz * e2 + nz * hw], [x2 + ux * e2 + nx * hw, z2 + uz * e2 + nz * hw],
      [x2 + ux * e2 - nx * hw, z2 + uz * e2 - nz * hw], [x1 - ux * e2 - nx * hw, z1 - uz * e2 - nz * hw]];
    this.region(id, poly, o.floorKey ?? 'floor');
    return poly;
  }

  // walkable region (also generates its polished floor slab)
  region(id, poly, floorKey = 'floor') {
    this.regions.push({ id, poly });
    if (floorKey) {
      const shape = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ShapeGeometry(shape);
      g.rotateX(-Math.PI / 2);
      g.translate(0, floorKey === 'floorDark' ? 0.008 : 0.004, 0);
      this.addGeo(floorKey, g);
    }
  }

  // horizontal slab from a plan polygon (with optional holes) at height y
  slab(key, poly, y, thickness = 0.3, holes = []) {
    const shape = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, z)));
    for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, z))));
    const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 32 });
    g.rotateX(Math.PI / 2);                // shape (x, z) -> world (x, -depth, z)
    g.translate(0, y + thickness, 0);      // bottom face at y
    this.addGeo(key, g);
  }

  addCircle(x, z, r) { this.circles.push({ x, z, r }); }
  addRect(x0, z0, x1, z1) {
    const s = (a, b, c, d) => this.segments.push({ x1: a, z1: b, x2: c, z2: d, t: 0.02 });
    s(x0, z0, x1, z0); s(x1, z0, x1, z1); s(x1, z1, x0, z1); s(x0, z1, x0, z0);
    this.mapLines.push({ x1: x0, z1: z0, x2: x1, z2: z0, kind: 'object' }, { x1: x1, z1: z0, x2: x1, z2: z1, kind: 'object' },
      { x1: x1, z1: z1, x2: x0, z2: z1, kind: 'object' }, { x1: x0, z1: z1, x2: x0, z2: z0, kind: 'object' });
  }

  finalize() {
    for (const [key, geos] of this.buckets) {
      const merged = mergeGeometries(geos, false);
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, this.mats[key]);
      mesh.name = 'arch:' + key;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      this.scene.add(mesh);
      this.meshes.push(mesh);
      geos.forEach(g => g.dispose());
    }
    this.buckets.clear();
    return this.meshes;
  }
}

// helpers -------------------------------------------------------------
export const circlePoly = (cx, cz, r, n = 48) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * Math.PI * 2), cz + r * Math.sin(i / n * Math.PI * 2)]);
export const rectPoly = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function stadiumPoly(cx, z0, z1, r, n = 24) { // vertical stadium: straight sides x=cx±r between z0 (north) and z1 (south)
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; pts.push([cx + r * Math.cos(a), z0 + r * Math.sin(a)]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; pts.push([cx + r * Math.cos(a), z1 + r * Math.sin(a)]); }
  return pts;
}
export function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) inside = !inside;
  }
  return inside;
}
// rotation that makes a +z-facing object face direction (dx, dz)
export const faceYaw = (dx, dz) => Math.atan2(dx, dz);
