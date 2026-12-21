# BEYOND FORM — Academic Presentation

*Deliverable 8 · Comparative History of Contemporary Architecture · topic: "Form, Space and Toyo Ito"*

## 1. Purpose

Seminars usually present architectural research as text read aloud. **BEYOND FORM** tests a different format: the research is built as a walkable 3D museum. Visitors do not only read *about* form and space; they move through spaces that show the ideas:

* curvature and enclosure
* transparency and openness
* repetition and structural logic
* light
* the contrast between dark and bright environments

## 2. Research questions and how the museum answers them

| Research question | Spatial answer in the museum |
|---|---|
| How does Ito conceptualise form and space? | Each gallery's form comes from the project it shows: an enclosed curve (01), an open hall (02), a box made by a rule (03), a dark drum (04A), an arch field (04B) |
| How are technology and nature integrated? | The Tower of Winds installation turns simulated wind and sound into light and spatial sound. The courtyard garden and daylit oculi keep nature present all along the route |
| How do his projects differ in structural and spatial organisation? | Visitors compare them directly: walls (White U), light vaults (Silver Hut), tubes and plates (Sendai, with an exploded view), a pattern that is also the structure (Serpentine), arches (Tama) |
| How does he challenge the boundary between inside and outside? | The glass wall of Gallery 02 faces the garden, a glass bridge connects the galleries, the semi-outdoor theme of Silver Hut is shown, and the Tama hall has a glazed wall to the landscape |
| How can a virtual gallery communicate these ideas? | Through spatial sequence and contrast, interactive conceptual models, and comparison panels with a timeline and concept diagram at the end |

## 3. Methodology

1. **Source analysis.** The seminar paper (descriptive method, secondary sources) gave the selection of six case studies and the main arguments of its findings and discussion. Key facts were checked against other widely documented sources, and the corrections are listed in `01_Architectural_Concept.md` §6.
2. **Curatorial translation.** The six projects were grouped into four themes that follow the chronology: *origins of form*, *structure and transparency*, *geometry*, *environment*.
3. **Architectural design.** An original museum plan was designed as a loop around a void. Each room was then given a geometry, height and light that express its theme. The rooms are arranged as a sequence of contrasts.
4. **Interactive models.** For three projects, the underlying principle was abstracted into a model visitors can change: structure (Sendai), generative rule (Serpentine) and environmental response (Tower of Winds). Each model is labelled as conceptual, not as a replica.
5. **Implementation.** The museum is a real-time 3D web application (three.js). Its geometry is generated from a parametric plan, so the floor plan, the collision model and the 3D building all come from one source.

## 4. Architectural concept, in short

The museum is a ring of rooms around a garden that visitors cannot enter, a reference to the inner court of White U. The visit is a sequence of spatial changes:

* low → high (01 → 02)
* enclosed → transparent (01 → 02 and the glass bridge)
* composed → generated (02 → 03)
* dark → bright (04A → 04B)
* many voices → one reflection (05)

## 5. Educational contribution

* **Embodied understanding.** Scale, height and light are experienced at eye level, not described.
* **Learning by manipulation.** Students can separate Sendai's plates from its tubes, or change the rule behind a pavilion, and see the effect immediately.
* **Comparison.** The final room links all six projects to three concepts, with a timeline and a diagram, and asks visitors which concept matters most to them.
* **Honesty about sources.** Every image is labelled with its source. Every model states what it does *not* reproduce, and the corrections to the paper are documented.
* **Reusable.** Content is kept separate from the architecture (`exhibits.js`), so the museum can host other architects or another course.

## 6. Limitations and future work

* The images come from the seminar paper. For public use their rights holders must be identified, and higher-resolution drawings would make the panels stronger.
* The models are abstractions, not documentation. Precise models (for example, Sendai's 13 tubes, or Tama's curved grid) would need primary drawings.
* Possible extensions: a short guided-tour audio narration, a version in Albanian, a VR headset mode (WebXR), and more works (for example, Taichung National Theater, which the paper's abstract mentions).

## 7. Suggested 10-minute presentation script

1. **(1 min)** Start screen: the research question, and why a museum instead of a lecture.
2. **(1 min)** Atrium: the museum as a loop around a void (open the map with M).
3. **(2 min)** Gallery 01: White U → Silver Hut. Stand in the curved passage and read the comparison wall.
4. **(2 min)** Gallery 02: explode the Sendai model: plates, tubes, skin.
5. **(1.5 min)** Gallery 03: switch between configurations A and B, and move the light.
6. **(1.5 min)** Gallery 04: raise the wind in the dark drum, then step into the bright arch field.
7. **(1 min)** Final Reflection: timeline, concept diagram, vote at the station, conclusion.
