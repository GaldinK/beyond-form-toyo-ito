// =====================================================================
// BEYOND FORM — introduction sequence (plain script, no dependencies, so
// it works immediately while three.js and the museum are still loading).
// Screens 01–04: presentation · Screen 05: floor plan + START 3D EXPLORATION.
// main.js fills the plan, listens to the choices and starts the 3D walk.
// =====================================================================
(function () {
  const root = document.getElementById('intro');
  const slides = [...root.querySelectorAll('.slide')];
  const dots = document.getElementById('intro-dots');
  const step = document.getElementById('intro-step');
  const back = document.getElementById('intro-back');
  const next = document.getElementById('intro-next');
  const skip = document.getElementById('intro-skip');
  const PLAN = slides.length - 1;
  let cur = -1;

  const settings = { nav: 'fps', night: false, sound: false };
  const listeners = { sound: [], night: [], slide: [] };
  const emit = (k, v) => listeners[k].forEach(f => f(v));

  slides.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button title="${s.dataset.title}"><span>${String(i + 1).padStart(2, '0')}</span>${s.dataset.title}</button>`;
    li.firstChild.addEventListener('click', () => go(i));
    dots.appendChild(li);
  });

  function go(i) {
    i = Math.max(0, Math.min(PLAN, i)); if (i === cur) return;
    const dir = i > cur ? 1 : -1;
    slides.forEach((s, k) => {
      s.classList.toggle('active', k === i);
      s.classList.toggle('before', k < i); s.style.setProperty('--dir', dir);
    });
    [...dots.children].forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
    cur = i;
    step.textContent = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    back.style.visibility = i === 0 ? 'hidden' : 'visible';
    next.style.display = i === PLAN ? 'none' : '';
    skip.style.visibility = i === PLAN ? 'hidden' : 'visible';
    root.classList.toggle('on-plan', i === PLAN);
    emit('slide', i);
  }
  back.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  skip.addEventListener('click', () => go(PLAN));
  addEventListener('keydown', (e) => {
    if (root.classList.contains('gone') || e.repeat) return;
    if (e.code === 'ArrowRight' || e.code === 'PageDown' || (e.code === 'Space' && cur < PLAN) || (e.code === 'Enter' && cur < PLAN)) { e.preventDefault(); go(cur + 1); }
    else if (e.code === 'ArrowLeft' || e.code === 'PageUp') { e.preventDefault(); go(cur - 1); }
    else if (e.code === 'End' || (e.code === 'Escape' && cur < PLAN)) go(PLAN);
    else if (e.code === 'Home') go(0);
  });

  // segmented choices on the plan screen
  function seg(attr, apply) {
    root.querySelectorAll(`[data-${attr}]`).forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll(`[data-${attr}]`).forEach(x => x.classList.toggle('active', x === b));
      apply(b.dataset[attr]);
    }));
  }
  seg('nav', v => { settings.nav = v; });
  seg('dn', v => { settings.night = v === 'night'; emit('night', settings.night); });
  seg('snd', v => setSound(v === 'on', true));

  const sndBtn = document.getElementById('intro-sound');
  function setSound(on, fromSeg) {
    settings.sound = on;
    sndBtn.textContent = '♪ Sound: ' + (on ? 'on' : 'off'); sndBtn.classList.toggle('on', on);
    if (!fromSeg) root.querySelectorAll('[data-snd]').forEach(x => x.classList.toggle('active', x.dataset.snd === (on ? 'on' : 'off')));
    emit('sound', on);
  }
  sndBtn.addEventListener('click', () => setSound(!settings.sound));

  window.Intro = {
    settings, go, get index() { return cur }, PLAN,
    on(k, f) { listeners[k].push(f); },
    setNight(n) { settings.night = n; root.querySelectorAll('[data-dn]').forEach(x => x.classList.toggle('active', (x.dataset.dn === 'night') === n)); },
    setSound(on) { if (on !== settings.sound) setSound(on); },
    hide() { root.classList.add('leaving'); setTimeout(() => { root.classList.add('gone'); root.classList.remove('leaving'); }, 900); },
    show(i = PLAN) { root.classList.remove('gone', 'leaving'); go(i); },
  };
  go(0);
  if (window.I18N?.start === 'sq') I18N.set('sq');     // language chosen on an earlier visit, or ?lang=sq
})();
