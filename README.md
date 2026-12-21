# BEYOND FORM — A Virtual Architectural Journey Through Toyo Ito's Work

A browser-based, walkable 3D architecture museum: an entrance atrium, four galleries and a final reflection space, built with **three.js**. Every architectural description in it carries a visible source citation (see "Citations and bibliography" below).

* Concept and floor plan: [docs/01_Architectural_Concept.md](docs/01_Architectural_Concept.md) · [docs/floorplan.svg](docs/floorplan.svg)
* Academic presentation: [docs/02_Academic_Presentation.md](docs/02_Academic_Presentation.md)

---

## 1. Launch (Deliverables 11–12)

The project uses JavaScript modules and loads images as textures, so it must be served by a small local web server. Opening `index.html` by double-clicking will not work.

**Windows, easiest:** first **extract the ZIP** (right-click → Extract All…), then double-click **`START-GALLERY.bat`** in the extracted folder. It starts a small server built on Windows PowerShell (`serve.ps1`, nothing to install) and opens `http://localhost:8123/` in your browser. Keep the black window open while visiting; close it to stop. If Windows SmartScreen warns about the file, choose *More info → Run anyway*.

**Manually, any OS** (from inside the `BeyondForm-ToyoIto` folder):

```powershell
python -m http.server 8123
```

Then open <http://localhost:8123/>. If you have Node.js but not Python, run `npx http-server -p 8123` instead.

**Requirements**

* A desktop browser with WebGL 2: Chrome, Edge or Firefox (current versions).
* **An internet connection.** three.js r170 and the two fonts load from CDNs (`cdn.jsdelivr.net`, `fonts.googleapis.com`). To work offline, see section 5.
* No build step and no npm install. Every file in the folder is plain source code.

## 2. Using the gallery

**Presentation sequence.** The application opens with an academic introduction, and the 3D museum stays hidden until the visitor reaches the end:

1. **Screen 01, Project title:** BEYOND FORM · Form, Space, and Toyo Ito, with the UBT logo and the educational-use note.
2. **Screen 02, Introduction:** architecture and Toyo Ito's approach.
3. **Screen 03, Project objective.**
4. **Screen 04, From concept to experience:** theory → digital representation → spatial exploration.
5. **Screen 05, Architectural organization (museum floor plan):** drawn from the real 3D geometry, with the main entrance, every gallery, the start position and the animated visitor route. Here the visitor chooses navigation (mouse + WASD, or click to walk), Day or Night, and Sound off or on.
6. **START 3D EXPLORATION:** the camera flies from the top-down plan view to the main entrance at eye level, then the visitor is placed in the atrium. Nothing moves until the visitor walks. Click or press any key to skip the flight.

To move through the introduction, use **CONTINUE**/**Back**, the numbered steps at the bottom, or the arrow keys. **Skip introduction** jumps straight to the floor plan, which is always shown before the 3D museum. **♪ Sound** (top right) plays a quiet ambience; sound is off unless the visitor turns it on. Menu → *Return to the introduction & floor plan* goes back to screen 05.

| Input | Action |
|---|---|
| **START 3D EXPLORATION** | Enters the museum in the navigation mode chosen on the plan screen |
| W A S D / arrow keys (+ Shift) | Walk (faster) |
| Mouse | Look around |
| E | Read the panel or operate the console under the crosshair; at a model stand, **PRESS E TO EXPLORE** |
| E / Esc (in the Model Explorer) | Return to the museum walk |
| M | Museum map; click a gallery to go there |
| T, then N / B | Guided tour with 12 stops: start/stop, next, previous |
| L | Switch between Day and Night mode (≈3 s transition) |
| H | Help |
| Esc / ☰ Menu | Release the mouse and open the menu (see below) |

**Model stands and the Model Explorer.** Each of the six projects has a lit vitrine with a conceptual model (White U and Silver Hut in 01, Sendai in 02, Serpentine in 03, Tower of Winds in 04A, Tama in 04B). Press **E** (or click, in click mode) to open it full screen: drag to rotate, scroll to zoom, right-drag to move, use Axon / Plan / Elevation / Reset view, show or hide elements, cut a horizontal section, and read *About the project*. Project-specific tools:

* **White U:** roof, enclosure (solid/transparent), courtyard, circulation and daylight layers.
* **Silver Hut:** separate the structural layers (columns, lattice vaults, aluminium skin).
* **Sendai Mediatheque:** exploded view, facade transparency, tubes coloured by function, plates/skin/tubes on or off.
* **Serpentine Pavilion:** rule presets, iterations, density, solid/void ratio, transparency, analysis colours.
* **Tower of Winds:** wind, city noise and atmosphere sliders with live meters, linked to the tower and its sound in 04A.
* **Tama Library:** arch rhythm coloured by span, arches/slab/facade/floor and circulation layers.

The models are educational conceptual interpretations, not exact replicas.

**Lighting.** Galleries have ceiling-hung track systems with one aimed spotlight per work (visible beam and a scallop of light on the wall), linear wall-washers, recessed LED lines, downlights and a dedicated accent spot on every model stand. Night mode strengthens all of them.

The top bar has Map, Tour, Day/Night, Sound on/off, Help and ☰ Menu. The menu has four sections:

* **Navigation:** museum map, guided tour, reset position, switch navigation mode.
* **Display:** Day mode / Night mode.
* **Audio:** sound on/off, master volume, ambient volume, footsteps on/off, spatial (3D) audio on/off, guided-tour narration (uses the browser's built-in speech voice; off by default).
* **Information:** current gallery, the description of that gallery, the research context (question, method, honesty of representation), help.

## 3. Testing checklist (before presenting)

1. The introduction opens automatically. Step through screens 01–05 with CONTINUE; Skip introduction must land on the floor plan. The plan screen says **Ready** and **START 3D EXPLORATION** is active. The camera flight ends in the atrium, with the chosen Day/Night and sound settings applied.
2. Walk from the atrium through every gallery and back to the atrium without teleporting. You should not be able to walk through walls, glass, columns, plinths or the tower.
3. In Gallery 02, operate the console (E): try *Highlight*, *Skin*, *Exploded view* and *Labels*.
4. In Gallery 03, switch between A and B, change pattern repetition, transparency and the light sliders. The shadow pattern on the floor should change.
5. In Gallery 04A, turn the sound on, stand near the tower and move the wind, sound and illumination sliders.
6. Press **L** next to a window (the final room has the panoramic one). The sky darkens, city windows light up, and the galleries switch to warm artificial light; all panels must stay readable. Press L again for day.
7. With sound on, walk from 01 (White U side → Silver Hut side) into 02: the ambience should change gradually, not abruptly. Try the Audio controls in the menu.
8. At each of the six model stands press E: rotate, zoom, use the layer toggles and sliders, open *About the project*, then press E to return and keep walking.
9. Press M on the map and click a gallery.
10. Press T and step through the tour with N.
11. Optional performance check: press F12 and type `BEYOND.fps` in the console (about 60 is ideal). Test on the presentation laptop itself.

## 4. Project structure

```
BeyondForm-ToyoIto/
├─ index.html              page, introduction screens, overlays, import map (three.js from CDN)
├─ START-GALLERY.bat       local server launcher (Windows)
├─ serve.ps1               the small PowerShell web server the launcher starts
├─ css/style.css           interface styling
├─ assets/figures/         17 figures collected for the course project (rights holders still to be identified)
├─ js/
│  ├─ main.js              renderer, main loop, input/state handling, tour
│  ├─ data/exhibits.js     ALL CONTENT: texts, images, sources, timeline, tour stops
│  ├─ world/
│  │  ├─ museum.js         the architecture: rooms, walls, windows, corridors, panels, fixtures
│  │  ├─ builder.js        walls/arcs/windows/corridors → merged geometry + collision + plan
│  │  ├─ city.js           urban skyline (one merged mesh, emissive windows at night)
│  │  ├─ lighting.js       lighting manager + Day/Night system
│  │  ├─ materials.js      shared materials and procedural textures
│  │  ├─ panels.js         exhibition panels drawn on canvas textures
│  │  ├─ geom.js           lattice tubes, bars, labels, seeded random
│  │  ├─ sendai.js         Gallery 02 installation
│  │  ├─ serpentine.js     Gallery 03 installation
│  │  └─ winds.js          Gallery 04A installation
│  ├─ explorer/models.js   the six conceptual models + their layers, controls and notes
│  ├─ explorer/explorer.js the full-screen Model Explorer (orbit, views, section cut, panel)
│  ├─ nav/player.js        first-person/click navigation and collision
│  ├─ ui/intro.js          introduction sequence (screens, Skip, settings on the plan screen)
│  ├─ ui/ui.js             HUD, info overlay, consoles, map, presentation floor plan, SVG plan export
│  └─ audio/audio.js       audio manager: procedural, location-aware Web Audio (no audio files)
└─ docs/                   concept, floor plan, presentation
```

**Dependencies:** three.js **0.170.0**, using `three.module.js` and the add-ons `RoomEnvironment`, `BufferGeometryUtils` and `OrbitControls` (Model Explorer), plus the Google Fonts *Inter* and *Cormorant Garamond*. No other libraries, paid assets or audio files are used. All sound is generated in code.

## 5. Modifying the project

* **Introduction screens:** their text is in `index.html` inside `<section id="intro">`, one `<article class="slide">` per screen. Add or remove an `<article>` and the step counter and navigation adapt automatically; the floor plan must stay the last screen. The floor-plan drawing is `presentationPlan()` in `js/ui/ui.js`, and the camera flight is `CINE_PTS` and `cine.DUR` in `js/main.js`.
* **Change texts, captions or sources:** edit `js/data/exhibits.js`. `PROJECTS` holds the overlay texts, `WALL` the short wall texts, `TIMELINE`, `CONCEPT_LINKS` and `TOUR`.
* **Replace or add an image:** put the file in `assets/figures/`, register it in `IMAGES` in `exhibits.js` with its pixel aspect ratio (`width / height`), then reference its key from a panel in `museum.js`: `wallPanel({ type: 'image', w: 2.0, image: 'yourKey' }, x, z, yaw, { label, id })`.
* **Add or move a panel:** coordinates are in metres on the plan. x points east and z points south. `yaw` is the direction the panel faces: `0` = south, `Math.PI` = north, `Math.PI/2` = east, `-Math.PI/2` = west.
* **Change the architecture:** see `museum.js`. Each room is a few calls: `B.wallLine` (straight wall with door `gaps`), `B.wallArc` (curved wall), `B.corridor`, `B.region` (walkable floor) and `B.slab` (ceiling with optional skylight holes). Collision and the map update automatically.
* **Windows:** add `sill` to a door gap to make it a glazed window, e.g. `gaps: [{ at: 5, w: 2, sill: 0.9, dh: 2.7 }]` (works for `wallLine` and `wallArc`). It appears on the map automatically.
* **Lighting / Day–Night:** gallery lights are the `light(...)` calls in `museum.js`; `downlights(...)`, `artFixture` (added to every panel) and `cove(...)` place visible fixtures. All day and night values (sky, fog, exposure, lamp brightness, how much stronger artwork lighting gets at night) are in the `DAY` and `NIGHT` tables at the top of `js/world/lighting.js`.
* **City:** density, heights and the clear zone around the museum are at the top of `buildCity` in `js/world/city.js`.
* **Sound:** each gallery's soundscape is one line in `PROFILES` at the top of `js/audio/audio.js` (room tone, wind, city, reverb, rates of birds/pages/footsteps/tones); `NIGHT_MUL` sets how night changes them.
* **Offline use:** download `three.module.js` and `examples/jsm/` for version 0.170.0 into a folder such as `vendor/three/`, then point the two paths in the `importmap` in `index.html` to it. Fonts fall back to Georgia and Arial automatically.

## 6. Deploying online

The folder is a static website: no server code and no build step. To publish it, upload the whole `BeyondForm-ToyoIto` folder to any static host, for example GitHub Pages (push the folder to a repository, then Settings → Pages), Netlify (drag the folder onto app.netlify.com/drop) or a university web space. `index.html` must stay at the root. Check the image rights first (section 8).

## 7. Presenting

* Use full screen (F11) on a laptop connected to power. Present the introduction screens and the floor plan first, then press START 3D EXPLORATION. In the atrium, press **T** to follow the guided tour. It covers the argument in about 10–12 minutes.
* If the projector machine is slow, use **click navigation**, or lower `setPixelRatio(Math.min(devicePixelRatio, 1.5))` in `main.js` to `1`.
* Suggested script: [docs/02_Academic_Presentation.md](docs/02_Academic_Presentation.md).

## 8. Image rights

The figures are used for academic, non-commercial purposes. Their original photographers and rights holders have not been identified yet. Check and credit them, or replace the images, before publishing the gallery online.

## Language: English / Albanian

The **English | Shqip** switch is on every introduction screen, in the top bar of the museum (EN / SQ) and in Menu → Display. It changes everything live: slides, floor plan, menus, wall panels, project texts, model explorer, guided tour and references. The choice is remembered in the browser; adding `?lang=sq` to the address opens the museum in Albanian.

- All Albanian text is in `js/data/sq.js` as `"English text": "Teksti shqip"`. Correct the right-hand side only. If you change an English text, change the matching left-hand side too, otherwise that text stays in English.
- `js/ui/i18n.js` does the switching. In the browser console `I18N.missing` lists texts that have no translation.
- Book and article titles and the bibliography entries stay in their original language.
- Tour narration in Albanian needs an Albanian voice in the browser (Microsoft Edge usually offers one); without it the tour text is only shown.

## Citations and bibliography (two-level system)

All references live in **one file**: `js/data/references.js` (Chicago notes-and-bibliography style, each with a unique id, category A–D, ISBN/DOI/link where verified, what it supports and how far it was checked).

- **Level 1, visible short citation.** Every text block names its sources by id: `PROJECTS[*].sections = [heading, text, [ids]]` and `WALL[*].cite = [ids]` in `js/data/exhibits.js`, plus the `about` entries in `js/explorer/models.js`. The 3D wall panels print a grey "Source: …" line under a divider. In the information windows and the model explorer the line is clickable and opens the full entry. The id `'cur'` marks a curatorial interpretation ("Curatorial interpretation, based on: …").
- **Level 2, expanded bibliography.** **VIEW REFERENCES** (information window header, model explorer About tab) and **VIEW ALL PROJECT REFERENCES** (end of each READ section) open the project's references (`PROJECT_REFS`). **Menu → Sources & bibliography** opens the complete bibliography: A books, B articles and journals, C official sources, D image credits, plus the research leads that were examined but not cited. The panel (`js/ui/refs.js`) sits above everything else; **Esc / E / Close** return to exactly where you were.
- **Verification levels.** *Content checked* (the page was read), *Summary/abstract checked*, *Catalogue-verified* (publication data confirmed in library catalogues, passages not read: no page numbers or quotations are taken from these books).
- The student seminar paper is not cited anywhere in the museum.