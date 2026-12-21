// =====================================================================
// BEYOND FORM — application entry: renderer, loop, input state machine.
// =====================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildMuseum, ROOMS } from './world/museum.js';
import { Player } from './nav/player.js';
import { UI } from './ui/ui.js';
import { AudioEngine } from './audio/audio.js';
import { TOUR, ROOM_INFO } from './data/exhibits.js';
import { DayNight } from './world/lighting.js';
import { ModelExplorer } from './explorer/explorer.js';
import { RefPanel } from './ui/refs.js';

const $ = (s) => document.querySelector(s);
const loading = $('#loading');

// ------------------------------------------------------------ renderer
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xe4e8ea, 60, 260);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 700);
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// ------------------------------------------------------------ world
loading.textContent = 'Building the museum…';
try { await Promise.race([document.fonts.load('500 40px "Cormorant Garamond"'), document.fonts.load('400 20px Inter'), new Promise(r => setTimeout(r, 2500))]); } catch {}
const world = buildMuseum(scene);
const player = new Player(camera, canvas, world);
const ui = new UI(world);
const audio = new AudioEngine();
const daynight = new DayNight(world, scene, renderer);
window.BEYOND = { world, player, ui, scene, renderer, daynight, audio }; // handy for debugging / presenting
function syncDayNight() {
  const night = daynight.isNight;
  document.querySelectorAll('.dn-btn').forEach(b => { b.innerHTML = (night ? '☾ Night' : '☀ Day') + ' <kbd>L</kbd>'; b.classList.toggle('night', night); });
  $('.seg-day').classList.toggle('active', !night); $('.seg-night').classList.toggle('active', night);
}
daynight.onChange((night) => { audio.setNight(night); syncDayNight(); ui.toast(night ? 'Night mode — the city lights up; the galleries switch to artificial light.' : 'Day mode — daylight returns through the windows.'); });
syncDayNight();
function syncSound() {
  document.querySelectorAll('.sound-btn').forEach(b => b.textContent = 'Sound: ' + (audio.muted ? 'off' : 'on'));
  $('#sound-toggle').checked = !audio.muted;
}

const START = ROOMS.atrium.spawn;
player.teleport(START[0], START[1], START[2]);
renderer.compile(scene, camera);

// ------------------------------------------------------------ introduction → floor plan
const Intro = window.Intro;
$('#plan-fig').innerHTML = ui.presentationPlan();          // drawn from the real museum geometry
audio.muted = !Intro.settings.sound;                        // sound stays off unless the visitor enables it
Intro.on('sound', (on) => { audio.init(); audio.setVolume(parseFloat($('#volume').value)); audio.setAmbient(parseFloat($('#ambient').value)); audio.setMuted(!on); syncSound(); });
Intro.on('night', (n) => daynight.set(n));
if (Intro.settings.night) daynight.set(true);              // chosen while the museum was still loading
daynight.onChange((night) => Intro.setNight(night));
loading.textContent = 'Ready. Choose navigation, light and sound, then start.';
$('#start-3d').disabled = false;

// ------------------------------------------------------------ state machine
let state = 'intro';            // intro | cinematic | explore | overlay
let overlay = null;             // 'info' | 'controls' | 'map' | 'help' | 'pause'
let tour = -1;                  // tour index, -1 = off
let suppressPause = false;
let hovered = null;
const inMuseum = () => state === 'explore' || state === 'overlay';

function setMode(mode) {
  player.mode = mode; document.body.classList.toggle('clickmode', mode === 'click');
  $('[data-act=mode]').textContent = mode === 'click' ? 'Switch to mouse-look (WASD) mode' : 'Switch to click navigation';
}

// START 3D EXPLORATION: camera flies from the top-down plan view to the main
// entrance at eye level, then the visitor takes over (nothing moves without input).
const cine = { t: 0, done: true, HOLD: 0.7, DUR: 6.2 };
const CINE_PTS = [[-1, 80, -16.5], [-1, 66, 40], [0, 7, 44], [0, 1.68, 21]];
function startExploration() {
  const mode = Intro.settings.nav;
  audio.init(); audio.setVolume(parseFloat($('#volume').value)); audio.setAmbient(parseFloat($('#ambient').value));
  audio.setNight(daynight.isNight); audio.setMuted(!Intro.settings.sound); syncSound();
  setMode(mode); player.enabled = false; player.keys.clear();
  tour = -1; $('#tour-bar').classList.remove('show');
  state = 'cinematic'; Object.assign(cine, { t: 0, done: false });
  updateCine(0);
  Intro.hide(); setTimeout(() => { if (state === 'cinematic') $('#cine-hint').classList.add('show'); }, 900);
  if (mode === 'fps') player.lock();   // requested inside the click; the mouse is ignored until the flight ends
}
$('#start-3d').addEventListener('click', startExploration);
window.BEYOND.cine = cine;
const ease = (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function updateCine(dt) {
  if (cine.done) return;
  cine.t += dt;
  const u = THREE.MathUtils.clamp((cine.t - cine.HOLD) / cine.DUR, 0, 1), e = ease(u), v = 1 - e;
  const [a, b, c, d] = CINE_PTS, bz = (k) => v * v * v * a[k] + 3 * v * v * e * b[k] + 3 * v * e * e * c[k] + e * e * e * d[k];
  camera.position.set(bz(0), bz(1), bz(2));
  camera.rotation.set(-Math.PI / 2 * (1 - ease(Math.min(1, u * 1.08))), 0, 0, 'YXZ');
  if (u >= 1) finishCine();
}
function finishCine() {
  if (cine.done) return; cine.done = true;
  $('#cine-hint').classList.remove('show');
  fadeTo(() => {
    player.teleport(START[0], START[1], START[2]);
    state = 'explore'; player.enabled = true; player.keys.clear();
    $('#hud').classList.remove('hidden');
    const fps = player.mode === 'fps';
    ui.toast(fps ? (player.isLocked() ? 'Welcome. Walk with W A S D, look with the mouse. Press T for a guided tour.' : 'Welcome. Click the view to look around, then walk with W A S D. Press T for a guided tour.')
                 : 'Welcome. Drag to look, click the floor to walk. Press T for a guided tour.', 5000);
  });
}
addEventListener('pointerdown', () => { if (state === 'cinematic' && cine.t > 1.2) finishCine(); });

// MODEL EXPLORER: "PRESS E TO EXPLORE" at a model stand opens the conceptual model full screen
let exploreReturn = null;       // when info is opened from the explorer, closing it returns there
const explorer = new ModelExplorer({
  ctx: { tower: world.installations.tower },
  onClose: () => closeOverlay(),
  onInfo: (id) => { const k = explorer.key; openOverlay('info', id); exploreReturn = k; },
});
window.BEYOND.explorer = explorer;
function openOverlay(kind, arg) {
  if (!inMuseum()) return;
  if (overlay) closeOverlay(false);
  overlay = kind; state = 'overlay'; player.enabled = false; player.keys.clear();
  if (player.isLocked()) { suppressPause = true; player.unlock(); }
  ui.setPrompt(null); document.body.classList.remove('hovering');
  if (kind === 'explorer') { explorer.show(arg); $('#hud').classList.add('dim'); }
  else if (kind === 'info') ui.openInfo(arg);
  else if (kind === 'controls') ui.openControls(arg);
  else if (kind === 'map') { $('#map').classList.add('open'); requestAnimationFrame(() => ui.drawMap(player, currentRoom)); }
  else if (kind === 'help') $('#help').classList.add('open');
  else if (kind === 'pause') { $('#m-room').textContent = ROOMS[rootRoom()]?.name ?? '—'; syncDayNight(); syncSound(); $('#pause').classList.add('open'); }
  audio.click();
}
function closeOverlay(resume = true) {
  if (!overlay) return;
  const wasInfo = overlay === 'info';
  if (overlay === 'explorer') { explorer.hide(); $('#hud').classList.remove('dim'); }
  ui.closeInfo(); ui.closeControls();
  for (const id of ['#map', '#help', '#pause']) $(id).classList.remove('open');
  overlay = null; state = 'explore'; player.enabled = true;
  if (wasInfo && exploreReturn && resume) { const k = exploreReturn; exploreReturn = null; openOverlay('explorer', k); return; }
  exploreReturn = null;
  if (resume && player.mode === 'fps') player.lock();
}
player.onLockChange = (locked) => {
  if (locked) return;
  if (suppressPause) { suppressPause = false; return; }
  if (state === 'explore' && player.mode === 'fps') openOverlay('pause');
};
document.addEventListener('pointerlockerror', () => { if (state === 'explore' && player.mode === 'fps') openOverlay('pause'); });
canvas.addEventListener('click', () => { if (state === 'explore' && player.mode === 'fps' && !player.isLocked()) player.lock(); });

// ------------------------------------------------------------ interaction
function interact(target) {
  const info = target?.userData.interact; if (!info) return;
  if (info.explore) openOverlay('explorer', info.explore);
  else if (info.control) openOverlay('controls', world.installations[info.control].controls());
  else openOverlay('info', info.id);
}
const ray = new THREE.Raycaster();
const blockers = [...world.meshes.filter(m => !/glass|frosted/.test(m.name))];
const pickables = [...world.interactables, ...blockers];
function pick(ndc, maxDist) {
  ray.setFromCamera(ndc, camera); ray.far = maxDist;
  const hit = ray.intersectObjects(pickables, false)[0];
  return hit && hit.object.userData.interact ? hit.object : null;
}
let mouseNDC = new THREE.Vector2(0, 0);
addEventListener('pointermove', (e) => { mouseNDC.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
const marker = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 32), new THREE.MeshBasicMaterial({ color: 0x3f6f8f, transparent: true, opacity: 0.8, depthWrite: false }));
marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
player.onClick = (e) => {   // click-navigation mode
  if (state !== 'explore' || player.mode !== 'click' || e.target !== canvas) return;
  const ndc = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const obj = pick(ndc, 9); if (obj) { interact(obj); return; }
  ray.setFromCamera(ndc, camera); ray.far = 60;
  const hit = ray.intersectObjects([...world.floors, ...blockers], false)[0];
  if (hit && world.floors.includes(hit.object) && world.regionAt(hit.point.x, hit.point.z)) {
    player.walkTo(hit.point.x, hit.point.z); marker.position.set(hit.point.x, 0.03, hit.point.z); marker.visible = true;
  }
};

// ------------------------------------------------------------ tour
function fadeTo(fn) { const f = $('#fade'); f.classList.add('on'); setTimeout(() => { fn(); f.classList.remove('on'); }, 360); }
function goTour(i) {
  tour = (i + TOUR.length) % TOUR.length; const s = TOUR[tour];
  const yaw = Math.atan2(-(s.look[0] - s.p[0]), -(s.look[1] - s.p[1]));
  fadeTo(() => player.teleport(s.p[0], s.p[1], yaw, s.pitch ?? 0));
  $('#tour-step').textContent = `GUIDED TOUR · STOP ${tour + 1} OF ${TOUR.length}`;
  $('#tour-title').textContent = s.title; $('#tour-desc').textContent = s.text;
  $('#tour-bar').classList.add('show');
  narrateStop();
}
function narrateStop() {
  if (tour < 0) return; const s = TOUR[tour];
  if (audio.narrate(`${I18N.t(s.title)}. ${I18N.t(s.text)}`, I18N.lang) === 'novoice') ui.toast('This browser has no Albanian voice installed; the tour text stays on screen.', 4200);
}
I18N.onChange(narrateStop);
function toggleTour() { if (tour >= 0) { tour = -1; $('#tour-bar').classList.remove('show'); ui.toast('Tour ended — explore freely.'); } else goTour(0); }

// ------------------------------------------------------------ buttons & keys
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'map') overlay === 'map' ? closeOverlay() : openOverlay('map');
  else if (act === 'help') openOverlay('help');
  else if (act === 'menu') openOverlay('pause');
  else if (act === 'tour') { toggleTour(); if (overlay) closeOverlay(); }
  else if (act === 'tour-next') goTour(tour + 1);
  else if (act === 'tour-prev') goTour(tour - 1);
  else if (act === 'close' || act === 'resume') closeOverlay();
  else if (act === 'mode') { setMode(player.mode === 'fps' ? 'click' : 'fps'); closeOverlay(); }
  else if (act === 'reset') { closeOverlay(); fadeTo(() => player.teleport(START[0], START[1], START[2])); }
  else if (act === 'home') { closeOverlay(false); tour = -1; $('#tour-bar').classList.remove('show'); state = 'intro'; player.enabled = false; player.unlock(); $('#hud').classList.add('hidden'); Intro.setSound(!audio.muted); Intro.show(Intro.PLAN); player.teleport(START[0], START[1], START[2]); }
  else if (act === 'sound') { audio.setMuted(!audio.muted); syncSound(); }
  else if (act === 'daynight') daynight.toggle();
  else if (act === 'day') daynight.set(false);
  else if (act === 'night') daynight.set(true);
  else if (act === 'room-info') openOverlay('info', ROOM_INFO[rootRoom()] ?? 'intro');
  else if (act === 'research') openOverlay('info', 'research');
  else if (act === 'svg') { const blob = new Blob([ui.planSVG()], { type: 'image/svg+xml' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beyond-form-floorplan.svg'; a.click(); }
});
$('#volume').addEventListener('input', (e) => audio.setVolume(parseFloat(e.target.value)));
$('#ambient').addEventListener('input', (e) => audio.setAmbient(parseFloat(e.target.value)));
$('#steps-toggle').addEventListener('change', (e) => audio.setFootsteps(e.target.checked));
$('#sound-toggle').addEventListener('change', (e) => { audio.setMuted(!e.target.checked); syncSound(); });
$('#narration-toggle').addEventListener('change', (e) => { audio.setNarration(e.target.checked); narrateStop(); });
$('#spatial-toggle').addEventListener('change', (e) => audio.setSpatial(e.target.checked));
$('#map-canvas').addEventListener('click', (e) => {
  const id = ui.mapClick(e); if (!id) return; const sp = ROOMS[id].spawn;
  closeOverlay(); fadeTo(() => player.teleport(sp[0], sp[1], sp[2]));
});
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeOverlay(); });

// REFERENCES panel: a layer above any overlay. While it is open, keys belong to it;
// E / Esc close it and return to the information window, explorer or menu below.
const refs = new RefPanel();
window.BEYOND.refs = refs;
addEventListener('keydown', (e) => {
  if (!refs.isOpen) return;
  e.stopImmediatePropagation();
  if (e.code === 'Escape' || e.code === 'KeyE') refs.close();
}, true);

addEventListener('keydown', (e) => {
  if (state === 'cinematic') { finishCine(); return; }
  if (!inMuseum() || e.repeat) return;
  const k = e.code;
  if (overlay === 'explorer') {               // inside the explorer only E / Esc act; other keys belong to the model
    if (k === 'KeyE' || k === 'Escape') { if (e.target.closest?.('input')) e.target.blur(); closeOverlay(k === 'KeyE'); }
    return;
  }
  if (k === 'KeyE') { if (overlay === 'info' || overlay === 'controls') closeOverlay(); else if (!overlay && hovered) interact(hovered); }
  else if (k === 'KeyM') { overlay === 'map' ? closeOverlay() : openOverlay('map'); }
  else if (k === 'KeyH') { overlay === 'help' ? closeOverlay() : openOverlay('help'); }
  else if (k === 'KeyT') { toggleTour(); }
  else if (k === 'KeyL') { daynight.toggle(); }
  else if (k === 'KeyN' && tour >= 0) goTour(tour + 1);
  else if (k === 'KeyB' && tour >= 0) goTour(tour - 1);
  else if (k === 'Escape') { if (overlay && overlay !== 'pause') { closeOverlay(false); openOverlay('pause'); } else if (!overlay && player.mode === 'click') openOverlay('pause'); }
});

// ------------------------------------------------------------ loop
let currentRoom = 'atrium', reflHint = false;
const rootRoom = () => ROOMS[currentRoom]?.parent ?? currentRoom;
const clock = new THREE.Clock();
let frames = 0, fpsT = 0; window.BEYOND.fps = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (state === 'cinematic') updateCine(dt); else player.update(dt);
  world.update(dt, t);
  daynight.update(dt);
  const room = world.regionAt(player.pos.x, player.pos.z);
  if (room && room !== currentRoom) { currentRoom = room; if (room === 'refl' && !reflHint && state === 'explore' && tour < 0) { reflHint = true; ui.toast('Last room: read the three panels, then choose your idea at the round table.', 6000); } }
  if (inMuseum()) ui.setRoom(currentRoom);
  audio.setLocation(rootRoom(), player.pos.x);
  audio.update(camera, world, dt);
  if (marker.visible && !player.target) marker.visible = false;

  // hover / interaction prompt
  hovered = null;
  if (state === 'explore') {
    hovered = player.mode === 'fps' ? pick(new THREE.Vector2(0, 0), 3.6) : pick(mouseNDC, 9);
    const hi = hovered?.userData.interact;
    ui.setPrompt(hi?.label, player.mode === 'click', !!hi?.explore);
    document.body.classList.toggle('hovering', !!hovered);
  }
  if (overlay === 'map' && (frames % 10 === 0)) ui.drawMap(player, currentRoom);
  if (state !== 'intro' && !(overlay === 'explorer' && explorer.covering)) renderer.render(scene, camera);   // opaque screens hide the scene: save the GPU
  frames++; fpsT += dt; if (fpsT > 1) { window.BEYOND.fps = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
});
player.onStep = () => audio.step();
