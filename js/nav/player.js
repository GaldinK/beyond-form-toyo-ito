// =====================================================================
// NAVIGATION — first-person visitor: pointer-lock mouse look + WASD,
// or click-navigation mode (drag to look, click the floor to walk).
// Collision: circle-vs-segment push-out against the builder's plan data,
// plus a walkable-region check so the visitor can never leave the museum.
// =====================================================================
import * as THREE from 'three';

const EYE = 1.68, RADIUS = 0.35, WALK = 1.7, RUN = 3.2;

export class Player {
  constructor(camera, dom, world) {
    this.camera = camera; this.dom = dom; this.world = world;
    this.pos = new THREE.Vector3(0, 0, 9.5);
    this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0;
    this.keys = new Set();
    this.mode = 'fps';           // 'fps' | 'click'
    this.enabled = false;        // false while overlays are open
    this.target = null; this.stuck = 0;
    this.stepDist = 0; this.onStep = null; this.onLockChange = null;
    this.bob = 0;
    this.sensitivity = 0.0022;
    this._bind();
  }

  _bind() {
    addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; this.keys.add(e.code); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    document.addEventListener('mousemove', (e) => {
      if (this.isLocked() && this.enabled) this.look(e.movementX, e.movementY);
    });
    document.addEventListener('pointerlockchange', () => this.onLockChange?.(this.isLocked()));
    // click-mode drag look
    let down = null;
    this.dom.addEventListener('pointerdown', (e) => { if (this.mode === 'click' && this.enabled) down = { x: e.clientX, y: e.clientY, moved: 0 }; });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy);
      down.x = e.clientX; down.y = e.clientY;
      this.look(-dx * 1.6, -dy * 1.6);
    });
    addEventListener('pointerup', (e) => { if (down && down.moved < 6) this.onClick?.(e); down = null; });
  }

  isLocked() { return document.pointerLockElement === this.dom; }
  lock() { try { const p = this.dom.requestPointerLock({ unadjustedMovement: false }); p?.catch?.(() => {}); } catch { /* ignore */ } }
  unlock() { if (this.isLocked()) document.exitPointerLock(); }

  look(dx, dy) {
    this.yaw -= dx * this.sensitivity;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * this.sensitivity, -1.25, 1.25);
  }

  teleport(x, z, yaw = this.yaw, pitch = 0) {
    this.pos.set(x, 0, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.pitch = pitch; this.target = null; this.apply(0);
  }
  walkTo(x, z) { this.target = new THREE.Vector2(x, z); this.stuck = 0; }

  update(dt) {
    let f = 0, s = 0;
    if (this.enabled) {
      const k = this.keys;
      if (k.has('KeyW') || k.has('ArrowUp')) f += 1;
      if (k.has('KeyS') || k.has('ArrowDown')) f -= 1;
      if (k.has('KeyD') || k.has('ArrowRight')) s += 1;
      if (k.has('KeyA') || k.has('ArrowLeft')) s -= 1;
    }
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const desired = new THREE.Vector3();
    if (f || s) { this.target = null; desired.addScaledVector(fwd, f).addScaledVector(right, s).normalize(); }
    else if (this.target && this.enabled) {
      const d = new THREE.Vector3(this.target.x - this.pos.x, 0, this.target.y - this.pos.z);
      const dist = d.length();
      if (dist < 0.25) this.target = null;
      else {
        desired.copy(d.normalize()).multiplyScalar(Math.min(1, dist / 0.8));
        // gently turn toward the walking direction
        const want = Math.atan2(-d.x, -d.z); let diff = want - this.yaw;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff)); this.yaw += diff * Math.min(1, dt * 2.5);
      }
    }
    const speed = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) ? RUN : WALK;
    desired.multiplyScalar(speed);
    const a = 1 - Math.exp(-dt * 9);
    this.vel.lerp(desired, a);

    const before = this.pos.clone();
    const next = this.pos.clone().addScaledVector(this.vel, dt);
    this.collide(next);
    if (this.world.regionAt(next.x, next.z)) this.pos.copy(next);
    else this.vel.multiplyScalar(0);

    const moved = before.distanceTo(this.pos);
    if (this.target) { this.stuck = moved < 0.2 * dt ? this.stuck + dt : 0; if (this.stuck > 0.6) this.target = null; }
    this.stepDist += moved;
    if (this.stepDist > 0.72) { this.stepDist = 0; this.onStep?.(); }
    const sp = this.vel.length();
    this.bob += dt * sp * 5.2;
    this.apply(sp);
  }

  collide(p) {
    const segs = this.world.B.segments, circ = this.world.B.circles;
    for (let it = 0; it < 4; it++) {
      for (const s of segs) {
        const dx = s.x2 - s.x1, dz = s.z2 - s.z1, L2 = dx * dx + dz * dz;
        let t = L2 ? ((p.x - s.x1) * dx + (p.z - s.z1) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t));
        const cx = s.x1 + dx * t, cz = s.z1 + dz * t;
        let ox = p.x - cx, oz = p.z - cz; const d = Math.hypot(ox, oz), min = RADIUS + s.t / 2;
        if (d < min) {
          if (d < 1e-6) { ox = -dz; oz = dx; const l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l; p.x = cx + ox * min; p.z = cz + oz * min; }
          else { p.x = cx + ox / d * min; p.z = cz + oz / d * min; }
        }
      }
      for (const c of circ) {
        const ox = p.x - c.x, oz = p.z - c.z, d = Math.hypot(ox, oz), min = RADIUS + c.r;
        if (d < min && d > 1e-6) { p.x = c.x + ox / d * min; p.z = c.z + oz / d * min; }
      }
    }
  }

  apply(speed) {
    const bobY = Math.sin(this.bob) * 0.018 * Math.min(1, speed / WALK);
    this.camera.position.set(this.pos.x, EYE + bobY, this.pos.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
