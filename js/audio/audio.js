// =====================================================================
// AUDIO MANAGER — fully procedural (Web Audio API): no audio files, no
// licences. Starts only after the visitor clicks "Enter the Gallery".
//
//  master ─┬─ ambient bus (Ambient volume)  ← continuous layers + events
//          ├─ effects bus (footsteps, clicks)
//          └─ reverb (synthetic impulse; send level per room = acoustic size)
//
//  Continuous layers (one each, cross-faded per location, never restarted):
//    roomTone  brown noise, low-passed — the "air" of a room
//    air       very soft ventilation hiss
//    wind      band-passed noise with slow gusts
//    city      low rumble of a distant city
//  Events (scheduled at random intervals, rate per room):
//    birds · page turns · distant footsteps · delicate geometric tones
//  Positional (HRTF panners, distance attenuation):
//    Tower of Winds wind + city + electronic tones · Serpentine tones ·
//    birdsong beyond the Silver Hut window
//  Day/Night changes targets gradually (τ ≈ 2.5 s); nothing restarts.
// =====================================================================

// per-location profile: tone [lowpass Hz, gain], air, wind, city, reverb send, event rates (per second)
const PROFILES = {
  atrium: { tone: [900, 0.06], air: 0.012, wind: 0.0, city: 0.05, rev: 0.32, steps: 0.25, pages: 0, birds: 0, tones: 0 },
  whiteU: { tone: [420, 0.03], air: 0.018, wind: 0.0, city: 0.0, rev: 0.55, steps: 0, pages: 0, birds: 0, tones: 0 },
  silverHut: { tone: [620, 0.035], air: 0.006, wind: 0.05, city: 0.0, rev: 0.18, steps: 0, pages: 0, birds: 0.3, tones: 0 },
  g2: { tone: [1300, 0.06], air: 0.01, wind: 0.0, city: 0.02, rev: 0.6, steps: 0.45, pages: 0.12, birds: 0, tones: 0 },
  g3: { tone: [700, 0.04], air: 0.0, wind: 0.07, city: 0.0, rev: 0.3, steps: 0, pages: 0, birds: 0, tones: 0.55 },
  g4a: { tone: [380, 0.03], air: 0.0, wind: 0.0, city: 0.0, rev: 0.25, steps: 0, pages: 0, birds: 0, tones: 0 },
  g4b: { tone: [1000, 0.045], air: 0.008, wind: 0.0, city: 0.0, rev: 0.3, steps: 0.16, pages: 0.22, birds: 0, tones: 0 },
  refl: { tone: [450, 0.02], air: 0.0, wind: 0.0, city: 0.0, rev: 0.22, steps: 0, pages: 0, birds: 0, tones: 0 },
};
const NIGHT_MUL = { tone: 0.85, air: 0.9, wind: 0.8, city: 0.4, birds: 0.05, steps: 0.4, pages: 0.5, tones: 0.8 };
const PENTA = [392, 440, 523.25, 587.33, 659.25, 783.99];

export class AudioEngine {
  constructor() {
    this.ctx = null; this.volume = 0.7; this.ambient = 0.8; this.footsteps = true; this.muted = false;
    this.spatial = true; this.night = 0; this.loc = null; this.prof = PROFILES.atrium; this.narration = false;
    this._acc = { steps: 0, pages: 0, birds: 0, tones: 0, elec: 0 };
  }

  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : this.volume; this.master.connect(ctx.destination);
    this.ambBus = ctx.createGain(); this.ambBus.gain.value = this.ambient; this.ambBus.connect(this.master);
    this.fxBus = ctx.createGain(); this.fxBus.gain.value = 1; this.fxBus.connect(this.master);
    this.brown = this._noise(6, true); this.white = this._noise(2, false);
    // reverb
    this.verb = ctx.createConvolver(); this.verb.buffer = this._impulse(2.4);
    this.verbIn = ctx.createGain(); this.verbIn.gain.value = 0.3;
    this.verbIn.connect(this.verb).connect(this.master);

    // continuous layers
    const layer = (buf, type, f, q) => {
      const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; if (q) flt.Q.value = q;
      const g = ctx.createGain(); g.gain.value = 0;
      this._loop(buf).connect(flt).connect(g).connect(this.ambBus); return { flt, g };
    };
    this.L = {
      tone: layer(this.brown, 'lowpass', 800),
      air: layer(this.white, 'highpass', 2500),
      wind: layer(this.white, 'bandpass', 520, 0.7),
      city: layer(this.brown, 'lowpass', 280),
    };
    // slow gusts on the wind layer (LFO → extra gain)
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09; const lg = ctx.createGain(); lg.gain.value = 0;
    lfo.connect(lg).connect(this.L.wind.g.gain); lfo.start(); this.windLfo = lg;
    const hum = ctx.createGain(); hum.gain.value = 0.0025; hum.connect(this.ambBus);
    for (const f of [98, 147.2]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(hum); o.start(); }

    // positional sources
    this.towerWind = this._spatialLayer(this.white, 'bandpass', 600, 0.9);
    this.towerCity = this._spatialLayer(this.brown, 'lowpass', 260);
    this.towerTones = this._panner(); this.towerTones.connect(this.ambBus);
    this.pavTones = this._panner(); this.pavTones.connect(this.ambBus);
    this.birdPan = this._panner(); this.birdPan.connect(this.ambBus);
    this._setPos(this.birdPan, -37.5, 2.2, -14.5);
    this._applyProfile(0.01);
  }

  // ---------------------------------------------------------------- helpers
  _noise(sec, brown) {
    const ctx = this.ctx, b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    return b;
  }
  _impulse(sec) {
    const ctx = this.ctx, n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    return b;
  }
  _loop(buf) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * buf.duration); return s; }
  _panner() {
    const p = this.ctx.createPanner();
    p.panningModel = this.spatial ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 1.6; p.rolloffFactor = 1.7; p.maxDistance = 50;
    (this.panners ??= []).push(p); return p;
  }
  _spatialLayer(buf, type, f, q) {
    const flt = this.ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; if (q) flt.Q.value = q;
    const g = this.ctx.createGain(); g.gain.value = 0; const p = this._panner();
    this._loop(buf).connect(flt).connect(g).connect(p).connect(this.ambBus); return { flt, g, p };
  }
  _setPos(p, x, y, z) { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); }
  _to(param, v, tau = 1.4) { param.setTargetAtTime(v, this.ctx.currentTime, tau); }

  // ---------------------------------------------------------------- settings
  setVolume(v) { this.volume = v; if (this.master && !this.muted) this._to(this.master.gain, v, 0.1); }
  setAmbient(v) { this.ambient = v; if (this.ambBus) this._to(this.ambBus.gain, v, 0.2); }
  setFootsteps(on) { this.footsteps = on; }
  setMuted(m) { this.muted = m; if (this.master) this._to(this.master.gain, m ? 0 : this.volume, 0.1); if (m) window.speechSynthesis?.cancel(); }
  setSpatial(on) { this.spatial = on; for (const p of this.panners ?? []) p.panningModel = on ? 'HRTF' : 'equalpower'; }
  setNight(n) { this.night = n ? 1 : 0; if (this.ctx) this._applyProfile(2.5); }
  setNarration(on) { this.narration = on; if (!on) window.speechSynthesis?.cancel(); }
  narrate(text, lang = 'en') {
    if (!this.narration || this.muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const voice = lang === 'sq' ? speechSynthesis.getVoices().find(v => /^sq/i.test(v.lang)) : null;
    if (lang === 'sq' && !voice) return 'novoice';      // an English voice cannot read Albanian
    const u = new SpeechSynthesisUtterance(text); u.lang = voice ? voice.lang : 'en-GB'; if (voice) u.voice = voice; u.rate = 0.95; u.volume = Math.min(1, this.volume + 0.2);
    speechSynthesis.speak(u);
  }

  // location-aware ambience: room id (+ position for sub-zones such as White U / Silver Hut)
  setLocation(room, x) {
    let loc = room;
    if (room === 'g1') loc = x < -32 ? 'whiteU' : 'silverHut';
    if (!this.ctx || loc === this.loc) return;
    this.loc = loc; this.prof = PROFILES[loc] ?? PROFILES.atrium;
    this._applyProfile(1.4);
  }
  _applyProfile(tau) {
    const P = this.prof, N = this.night, m = (k) => 1 + (NIGHT_MUL[k] - 1) * N;
    this._to(this.L.tone.flt.frequency, P.tone[0], tau); this._to(this.L.tone.g.gain, P.tone[1] * m('tone'), tau);
    this._to(this.L.air.g.gain, P.air * m('air'), tau);
    this._to(this.L.wind.g.gain, P.wind * m('wind'), tau); this._to(this.windLfo.gain, P.wind * 0.7 * m('wind'), tau);
    this._to(this.L.city.g.gain, P.city * m('city'), tau);
    this._to(this.verbIn.gain, P.rev, tau);
  }

  // ---------------------------------------------------------------- one-shot sounds
  step() {
    if (!this.ctx || this.muted || !this.footsteps) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = this.white; s.playbackRate.value = 0.8 + Math.random() * 0.3;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520 + Math.random() * 300; bp.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    s.connect(bp).connect(g); g.connect(this.fxBus); g.connect(this.verbIn); s.start(t, Math.random()); s.stop(t + 0.14);
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.04, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og).connect(this.fxBus); o.start(t); o.stop(t + 0.12);
  }
  click() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.value = 880; g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.12);
    o.connect(g).connect(this.fxBus); o.start(t); o.stop(t + 0.13);
  }
  _distantStep() {      // soft, far-away footsteps of other visitors (mostly reverb)
    const ctx = this.ctx; let t = ctx.currentTime; const n = 3 + Math.floor(Math.random() * 5), gap = 0.5 + Math.random() * 0.15, pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - 0.8;
    const out = ctx.createGain(); out.gain.value = 0.018 + Math.random() * 0.012; out.connect(pan); pan.connect(this.ambBus); out.connect(this.verbIn);
    for (let i = 0; i < n; i++, t += gap) {
      const s = ctx.createBufferSource(); s.buffer = this.white; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 1.5;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      s.connect(bp).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + 0.1);
    }
  }
  _page() {             // a page turning: a soft filtered swish
    const ctx = this.ctx, t = ctx.currentTime, d = 0.22 + Math.random() * 0.18;
    const s = ctx.createBufferSource(); s.buffer = this.white; const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.setValueAtTime(1800, t); hp.frequency.linearRampToValueAtTime(3800, t + d); hp.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.022, t + d * 0.35); g.gain.linearRampToValueAtTime(0, t + d);
    const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.4 - 0.7;
    s.connect(hp).connect(g).connect(pan).connect(this.ambBus); g.connect(this.verbIn); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  _bird() {             // a short call of 2–5 chirps, positioned outside the Silver Hut window
    const ctx = this.ctx; let t = ctx.currentTime; const base = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++, t += 0.09 + Math.random() * 0.08) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.4), t + 0.05);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      o.connect(g).connect(this.birdPan); o.start(t); o.stop(t + 0.08);
    }
  }
  _tone(dest, freq, gain, dur = 1.6) {   // a delicate sine pluck with a soft fifth
    const ctx = this.ctx, t = ctx.currentTime;
    for (const [f, k] of [[freq, 1], [freq * 1.5, 0.25]]) {
      const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * k, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      o.connect(g).connect(dest); g.connect(this.verbIn); o.start(t); o.stop(t + dur + 0.05);
    }
  }

  // ---------------------------------------------------------------- per frame
  update(camera, world, dt) {
    if (!this.ctx) return;
    const L = this.ctx.listener, p = camera.position, t = this.ctx.currentTime;
    const fx = -Math.sin(camera.rotation.y), fz = -Math.cos(camera.rotation.y);
    if (L.positionX) {
      L.positionX.setTargetAtTime(p.x, t, 0.05); L.positionY.setTargetAtTime(p.y, t, 0.05); L.positionZ.setTargetAtTime(p.z, t, 0.05);
      L.forwardX.setTargetAtTime(fx, t, 0.05); L.forwardY.setTargetAtTime(0, t, 0.05); L.forwardZ.setTargetAtTime(fz, t, 0.05);
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(fx, 0, fz, 0, 1, 0); }
    if (this.muted) return;

    // Tower of Winds: localised wind + city + electronic tones following the installation
    const tower = world.installations.tower, pav = world.installations.pavilion, N = this.night;
    if (tower) {
      for (const pn of [this.towerWind.p, this.towerCity.p, this.towerTones]) this._setPos(pn, tower.cx, 2, tower.cz);
      const w = tower.level.wind, s = tower.level.sound;
      this.towerWind.g.gain.setTargetAtTime(0.04 + w * 0.3, t, 0.15);
      this.towerWind.flt.frequency.setTargetAtTime(350 + w * 900, t, 0.2);
      this.towerCity.g.gain.setTargetAtTime(s * 0.4 * (1 - N * 0.3), t, 0.2);
      this._acc.elec += dt * (0.4 + s * 1.6 + w * 0.6);
      if (this._acc.elec > 1) { this._acc.elec = 0; this._tone(this.towerTones, PENTA[Math.floor(Math.random() * PENTA.length)] * (Math.random() < 0.5 ? 1 : 2), 0.03 + tower.p.atmos * 0.03, 0.9); }
    }
    if (pav) this._setPos(this.pavTones, pav.cx, 1.6, pav.cz);

    // scheduled events for the current location
    const P = this.prof, m = (k) => 1 + (NIGHT_MUL[k] - 1) * N;
    const quiet = this.loc === 'g4b' && Math.sin(t * 0.07) < -0.35;     // periods of near-silence in the library
    const roll = (k, rate, fn) => { if (rate > 0 && Math.random() < rate * m(k) * dt) fn(); };
    if (!quiet) {
      roll('steps', P.steps, () => this._distantStep());
      roll('pages', P.pages, () => this._page());
    }
    roll('birds', P.birds, () => this._bird());
    if (P.tones) {   // a slow, regular geometric rhythm in Gallery 03
      this._acc.tones += dt * P.tones * m('tones');
      if (this._acc.tones > 1) { this._acc.tones = 0; this._tone(this.pavTones, PENTA[[0, 2, 4, 2, 1, 3][Math.floor(t / 2) % 6]], 0.035, 2.2); }
    }
  }
}
