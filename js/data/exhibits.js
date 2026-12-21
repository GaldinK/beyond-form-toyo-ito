// =====================================================================
// EXHIBIT DATA — all curatorial content lives here, separate from the
// museum geometry. Edit texts and images in this file only.
//
// CITATIONS: every text block carries a list of reference ids from
// js/data/references.js (the single bibliography of the museum).
//   PROJECTS[*].sections = [heading, text, [refIds]]
//   WALL[*].cite        = [refIds]   (printed under the 3D panel text)
// The id 'cur' (CURATORIAL) marks the exhibition's own interpretation,
// so that documented facts and curatorial readings stay distinguishable.
// =====================================================================
import { CURATORIAL as C } from './references.js';

const F = 'assets/figures/';
const RIGHTS = 'original photographer / rights holder not yet identified';

// image registry: src, natural aspect (w/h), caption, credit
export const IMAGES = {
  ito:        { src: F + 'fig01_toyo_ito.jpg',              aspect: 466 / 452,  caption: 'Toyo Ito', credit: 'Fig. 1 · ' + RIGHTS },
  whiteU:     { src: F + 'fig02_white_u_aerial.jpg',        aspect: 657 / 1000, caption: 'White U, Nakano, Tokyo (1976) — aerial view', credit: 'Fig. 2 · ' + RIGHTS },
  whiteUv:    { src: F + 'fig03_white_u_views.jpg',         aspect: 658 / 438,  caption: 'White U — exterior and interior views', credit: 'Fig. 3 · ' + RIGHTS },
  whiteUp:    { src: F + 'fig04_white_u_plan.jpg',          aspect: 705 / 774,  caption: 'White U — plan and sections (interior organisation)', credit: 'Fig. 4 · ' + RIGHTS },
  silver:     { src: F + 'fig05_silver_hut.jpg',            aspect: 1199 / 799, caption: 'Silver Hut — the recreation at the Toyo Ito Museum of Architecture, Imabari', credit: 'Fig. 5 · ' + RIGHTS },
  silverIn:   { src: F + 'fig06_silver_hut_interior.jpg',   aspect: 1217 / 818, caption: 'Silver Hut — interior under the roof structure', credit: 'Fig. 6 · ' + RIGHTS },
  winds:      { src: F + 'fig07_tower_of_winds.jpg',        aspect: 850 / 385,  caption: 'Tower of Winds, Yokohama (1986) — states of night illumination', credit: 'Fig. 7 · ' + RIGHTS },
  windsPlan:  { src: F + 'fig08_tower_of_winds_plans.jpg',  aspect: 671 / 800,  caption: 'Tower of Winds — construction plans of different levels', credit: 'Fig. 8 · ' + RIGHTS },
  sendaiS:    { src: F + 'fig09_sendai_structure.jpg',      aspect: 1,          caption: 'Sendai Mediatheque — 3D structural diagram: plates and tubes', credit: 'Fig. 9 · ' + RIGHTS },
  sendaiE:    { src: F + 'fig10_sendai_exterior.jpg',       aspect: 700 / 449,  caption: 'Sendai Mediatheque (2001) — glazed facade at dusk', credit: 'Fig. 10 · ' + RIGHTS },
  sendaiI:    { src: F + 'fig11_sendai_interior.jpg',       aspect: 751 / 499,  caption: 'Sendai Mediatheque — library floor between lattice tubes', credit: 'Fig. 11 · ' + RIGHTS },
  serpE:      { src: F + 'fig12_serpentine_exterior.jpg',   aspect: 1431 / 709, caption: 'Serpentine Gallery Pavilion 2002, Kensington Gardens, London', credit: 'Fig. 12 · ' + RIGHTS },
  serpI:      { src: F + 'fig13_serpentine_interior.jpg',   aspect: 1396 / 687, caption: 'Serpentine Pavilion 2002 — interior', credit: 'Fig. 13 · ' + RIGHTS },
  serpG:      { src: F + 'fig14_serpentine_geometry.jpg',   aspect: 1401 / 694, caption: 'Serpentine Pavilion 2002 — closed and open panels between the lines', credit: 'Fig. 14 · ' + RIGHTS },
  tamaE:      { src: F + 'fig15_tama_exterior.jpg',         aspect: 800 / 640,  caption: 'Tama Art University Library, Hachiōji (2007) — arched facade', credit: 'Fig. 15 · ' + RIGHTS },
  tamaI:      { src: F + 'fig16_tama_interior.jpg',         aspect: 1,          caption: 'Tama Art University Library — reading space', credit: 'Fig. 16 · ' + RIGHTS },
  tamaS:      { src: F + 'fig17_tama_section.jpg',          aspect: 1459 / 729, caption: 'Tama Art University Library — longitudinal section', credit: 'Fig. 17 · ' + RIGHTS },
};

// ---------------------------------------------------------------------
// PROJECTS (full records used in the information overlay — the READ section)
// sections: [heading, text, [reference ids]]
// ---------------------------------------------------------------------
export const PROJECTS = {
  intro: {
    title: 'Toyo Ito',
    kicker: 'Introduction',
    meta: [['Born', '1 June 1941, Keijo (Seoul)'], ['Education', 'University of Tokyo, Department of Architecture (graduated 1965)'], ['Studio', 'Urban Robot (URBOT), 1971 — renamed Toyo Ito & Associates, Architects, 1979'], ['Selected honours', 'RIBA Royal Gold Medal 2006 · Pritzker Architecture Prize 2013']],
    metaCite: ['pritzkerBio', 'britannica'],
    images: ['ito'],
    sections: [
      ['Who is Toyo Ito?', 'After graduating from the University of Tokyo in 1965, Toyo Ito worked in the office of Kiyonori Kikutake, one of the architects of the Metabolist movement. In 1971 he founded his own studio, Urban Robot (URBOT), renamed Toyo Ito & Associates, Architects in 1979.', ['pritzkerBio']],
      ["A career in steps", "Early years: most of his first works were houses. The Aluminum House (1971), near Tokyo, was a wooden frame completely covered in aluminium; White U followed in 1976.\nThe 1980s: he looked for a lightness in architecture that resembles air and wind. The Silver Hut (1984) and the Tower of Winds (1986) belong to these years.\nAfter 2001: the Sendai Mediatheque was followed by projects in Asia, Europe, North America and South America, among them the TOD’S building in Tokyo (2004) and the main stadium for the 2009 World Games in Kaohsiung, Taiwan.", ['pritzkerBio', 'naja2013']],
      ['Significance', 'In 2013 Ito became the 37th laureate of the Pritzker Architecture Prize. The jury described a body of work that combines conceptual innovation with superbly executed buildings, and pointed to his synthesis of structure, space and form and his sensitivity to landscape.', ['pritzkerJury', 'pritzkerBio']],
      ['Form and space', 'In this exhibition, form is read not as an aesthetic goal in itself but as the result of how space is meant to be experienced — fluid, permeable, with soft boundaries between inside and outside.', [C, 'pritzkerJury', 'turnbull2012']],
      ['Nature and technology', 'Ito has repeatedly turned to the natural world as a model for architecture — for systems that are fluid and variable rather than fixed. His essays of the 1980s and 1990s also explore how media and electronic technology change the experience of the city and of buildings.', ['pritzkerBio', 'turnbull2012', 'ito2011']],
      ["Why he questions the grid", "In a lecture at Princeton in 2009 Ito explained that the grid spread around the world in the twentieth century because it lets many buildings go up quickly, but that it also made cities look the same. By changing the grid slightly, he tries to bring buildings closer to their surroundings.", ['pritzkerBio']],
      ["Architecture for people: Home-for-All", "After the earthquake and tsunami of 11 March 2011, Ito and other Japanese architects developed “Home-for-All”: shared places where survivors could meet. The Pritzker jury named it as a direct expression of his social responsibility.", ['pritzkerBio', 'pritzkerJury']],
      ['Purpose of this exhibition', 'BEYOND FORM translates research on Toyo Ito into space. Instead of only reading about form and space, visitors move through them: the museum itself, its curved walls, transparent galleries and changing light, is part of the argument. Six projects (1976–2007) are presented in four galleries and a final reflection space.', [C]],
      ['Research questions', '1. How does Toyo Ito conceptualise architectural form and space?\n2. How are technology and nature integrated into his works?\n3. How do his projects differ in structural and spatial organisation?\n4. How does he challenge the boundary between interior and exterior?\n5. How can a virtual gallery communicate these ideas through spatial experience?', [C]],
    ],
  },

  whiteU: {
    title: 'White U', kicker: 'Gallery 01 — The Origins of Form',
    meta: [['Architect', 'Toyo Ito'], ['Year', '1976'], ['Location', 'Nakano, Tokyo, Japan'], ['Type', 'Private house for the architect\'s sister'], ['Status', 'Demolished in 1997'], ["Area", "151 m²"]],
    metaCite: ['pritzkerBio', 'stott2013', 'britannica'],
    images: ['whiteU', 'whiteUv', 'whiteUp'],
    sections: [
      ['Project overview', 'White U was built in 1976 in Nakano, Tokyo, as a house for Ito\'s older sister, who commissioned it after the death of her husband. It was demolished in 1997.', ['stott2013', 'pritzkerBio', 'britannica']],
      ["The story behind the house", "Ito’s sister had lived for some years in a high-rise apartment with her two young daughters. After her husband died she wanted a home with a closer connection to the ground. The plot next to Ito’s own house was for sale at that time.", ['stott2013']],
      ["From an L to a U", "The design began as an L-shaped house, because the sister wanted the different parts of the house to be visually connected. Then the discussion turned to what the house should mean for a grieving family, and the plan became an introverted U around a court.", ['stott2013']],
      ['Architectural concept', 'The house is introverted: its U-shaped plan separates the domain of the family from the outside world. Instead of windows to the street, its openings face an inner courtyard.', ['stott2013', 'wronski2013']],
      ['Form and space', 'The interior can be read as one long, curved corridor-room. The bend of the space, rather than walls, creates distinct places, and light entering from the court and from above describes the interior and marks its rhythm.', [C, 'stott2013', 'wronski2013']],
      ["Walking through the house", "Inside there is one long curved corridor. It ends in bedrooms: the mother’s at one end, the daughters’ at the other. Both ends are dark. The main light comes from the opening to the court, near the middle of the bend, described as the symbolic meeting point of the family. All interior surfaces are white.", ['stott2013']],
      ["Structure and materials", "The published project data name concrete as the material and give an area of 151 m². The exhibition shows White U as a closed, white, monolithic shell — the opposite of the light construction Ito used eight years later in the Silver Hut next door.", [C, 'stott2013']],
      ['Architectural significance', 'White U was Ito\'s first experiment with how light enters a building — a theme he extended in the Silver Hut. Organising space around a void and letting light rather than partitions define places is read here as a starting point for his later work.', ['wronski2013', C]],
      ["The end of the house", "Twenty-one years after its completion, when all three members of the family had moved out, the house was demolished while Ito watched. The source does not describe this as a sad event: the house was made for a time of mourning, and that time had passed. According to the Pritzker biography, White U brought a great deal of interest to Ito’s work.", ['stott2013', 'pritzkerBio']],
      ["Think about this", "Can a house be shaped by a feeling, and not only by functions? Compare the closed U with the open Silver Hut in the same gallery.", [C]],
    ],
  },

  silverHut: {
    title: 'Silver Hut', kicker: 'Gallery 01 — The Origins of Form',
    meta: [['Architect', 'Toyo Ito'], ['Year', '1984'], ['Location', 'Nakano, Tokyo, Japan (next to White U)'], ['Type', 'The architect\'s own house'], ['Today', 'A recreation stands at the Toyo Ito Museum of Architecture, Imabari (Ōmishima; museum opened 2011)'], ["Award", "Architectural Institute of Japan award, 1986"]],
    metaCite: ['pritzkerBio', 'wronski2013', 'tima'],
    images: ['silver', 'silverIn'],
    sections: [
      ['Project overview', 'Silver Hut was built in 1984 in Nakano, Tokyo, as Ito\'s own home, next to White U. The house in Tokyo no longer exists; a recreation of it stands today at the Toyo Ito Museum of Architecture on Ōmishima island, Imabari.', ['pritzkerBio', 'wronski2013', 'tima']],
      ['Architectural concept', 'The Silver Hut continued the experiment begun in White U on how light enters a building, but turned it outward: instead of a closed shell, a light roof structure and open, filtering surfaces.', ['wronski2013', C]],
      ['Form and space', 'In the exhibition the house is read as a sequence of semi-open rooms under light roofs, where the boundary between inside and outside becomes adjustable — a deliberate contrast to the inward-turned White U.', [C, 'wronski2013']],
      ["Structure and materials", "The data published for the rebuilt house explain the construction: concrete columns stand 3.6 m apart and carry steel beams and seven shallow arched roofs, some large and some small. The roofs are made of linked diamond-shaped steel frames, as in the original. Perforated aluminium sheet is one of the outer materials.", ['tima']],
      ["Ordinary materials, light house", "The Pritzker jury notes that Ito’s early works used standard industrial materials: tubes, expanded mesh, perforated aluminium sheet and permeable fabrics. The Silver Hut can be read as a clear example: things from the factory become a home.", [C, 'pritzkerJury']],
      ["Lightness as an idea", "Ito has explained that in most of his work of the 1980s he tried to remove conventional meaning with minimal means, and to develop a lightness in architecture that resembles air and wind.", ['pritzkerBio']],
      ["The house today", "The house was rebuilt on Ōmishima between September 2010 and May 2011. Today it is a place for workshops and research and keeps an archive of about 155 project drawings chosen by Ito. The Pritzker jury mentioned the rebuilding as a sign of his concern for the education of architects.", ['tima', 'pritzkerJury']],
      ["About the model in this gallery", "The model separates three layers: a column grid, light steel roof frames and a filtering skin. It is a simplified curatorial reading for learning, not an exact copy of the house.", [C, 'tima']],
      ['Architectural significance', 'Within eight years and on neighbouring plots, Ito moves from enclosure (White U) to lightness and openness (Silver Hut). The exhibition reads this shift as the beginning of the path towards Sendai and Tama.', [C, 'wronski2013']],
      ["Think about this", "How much wall does a home really need? Which parts of your own home could be open to air and light?", [C]],
    ],
  },

  compare01: {
    title: '1976 → 1984: From enclosure to openness', kicker: 'Gallery 01 — Comparison',
    meta: [['Projects', 'White U (1976) · Silver Hut (1984)'], ['Site', 'Neighbouring plots, Nakano, Tokyo']],
    metaCite: ['pritzkerBio', 'wronski2013'],
    images: ['whiteU', 'silver'],
    sections: [
      ['Spatial attitude', 'White U is introverted, with its openings toward an inner court. The Silver Hut opens up: the boundary between inside and outside becomes adjustable.', ['stott2013', 'wronski2013', C]],
      ['Light', 'Both houses are experiments in how light enters a building. In White U light is rare and describes space; in the Silver Hut it is filtered and diffuse.', ['wronski2013', C]],
      ["Side by side", "White U (1976): a house for a family in mourning · closed to the street · one curved white space · concrete · demolished in 1997.\nSilver Hut (1984): the architect’s own house · open to light and air · several light arched roofs · concrete columns and steel · rebuilt on Ōmishima as a workshop.", [C, 'stott2013', 'pritzkerBio', 'tima']],
      ['Evolution', 'Within eight years and on neighbouring plots, Ito moves from form as enclosure to form as a light membrane — read in this exhibition as the start of the path that leads to Sendai and Tama.', [C]],
      ["Think about this", "Both houses were made by the same architect, for his own family, next to each other. What changed: the site, the people, or his idea of space?", [C]],
    ],
  },

  sendai: {
    title: 'Sendai Mediatheque', kicker: 'Gallery 02 — Structure and Transparency',
    meta: [['Architect', 'Toyo Ito & Associates, Architects'], ['Structural engineer', 'Mutsuro Sasaki'], ['Completed', '2001'], ['Location', 'Sendai, Miyagi, Japan'], ['Programme', 'Public media centre: library, gallery and media facilities']],
    metaCite: ['pritzkerBio', 'sasaki2002', 'witte2002'],
    images: ['sendaiE', 'sendaiS', 'sendaiI'],
    sections: [
      ['Project overview', 'The Sendai Mediatheque, a public media centre in Sendai, was completed in 2001. Its structure was engineered by Mutsuro Sasaki.', ['pritzkerBio', 'sasaki2002', 'witte2002']],
      ["What happens inside", "The building works mainly as a library and an art gallery. Ito writes that the city administration worked to relax the divisions between the different programmes and to remove fixed barriers between media, so that visitors can move easily from one activity to another.", ['pritzkerBio', C]],
      ['Architectural concept', 'The building is reduced to a few elements: PLATES (thin floor slabs), TUBES (lattice steel columns) and SKIN (the facade that separates inside from outside).', ['witte2002', 'sasaki2002']],
      ['Form and space', 'Because the tubes stand irregularly across the plan, each floor reads as a free, open field without fixed walls, and the largely glazed facade makes the activity inside visible from the street.', ['witte2002', C]],
      ["A floor without fixed rooms", "Ito explains that the walls on each floor are kept to an absolute minimum. Functions can be placed freely in the open areas between the tubes, instead of being locked into rooms.", ['pritzkerBio']],
      ['Structure and materials', 'The floor plates are honeycomb steel plates with concrete; they are penetrated by thirteen tubes of steel lattice that carry the building. The tubes also house vertical movement, light and services.', ['pritzkerBio', 'sasaki2002', 'witte2002']],
      ["The three elements in simple words", "PLATES: the floors. Thin, flat slabs of honeycomb steel with concrete, where people read, meet and look at art.\nTUBES: the “trees”. Thirteen hollow steel tubes pass through all the floors and hold them up. Stairs, lifts, light, air and cables travel inside them.\nSKIN: the facade. It closes the building against the weather but lets the city look in.", [C, 'pritzkerBio', 'sasaki2002', 'witte2002']],
      ['Architectural significance', 'In Sendai structure stops being hidden behind walls: it becomes the organiser of space, movement and light and the image of the building.', [C, 'witte2002']],
      ["How it was received", "The Pritzker jury connects the building with Ito’s wish for a fluid architecture: the structural tubes made new kinds of interior space possible. Ito himself calls it one of the high points of his career.\nA note on the date: the Pritzker biography gives 2001 as the year of completion, the jury citation writes 2000. This exhibition uses 2001.", ['pritzkerJury', 'pritzkerBio']],
      ["Think about this", "If a floor has no rooms, who decides what happens where: the architect or the people who use it?", [C]],
    ],
  },

  sendaiModel: {
    title: 'Conceptual model: Plates · Tubes · Skin', kicker: 'Gallery 02 — Interactive installation',
    meta: [['Type', 'Educational, abstract model'], ['Not', 'a replica of the building — tube positions, number of floors and proportions are simplified']],
    images: ['sendaiS'],
    sections: [
      ['How to use', 'Walk around and under the model. Use the console (E) to highlight the structure, hide or reveal the facade skin, show labels and activate the exploded view, which separates the floors so that the continuity of the tubes becomes visible.', [C]],
      ['What to observe', 'The plates are perforated by the tubes; the tubes continue through all levels; the skin wraps but does not carry the building.', [C, 'witte2002', 'sasaki2002']],
    ],
  },

  serpentine: {
    title: 'Serpentine Gallery Pavilion 2002', kicker: 'Gallery 03 — Geometry and Experimentation',
    meta: [['Design', 'Toyo Ito and Cecil Balmond with Arup'], ['Year', '2002 (temporary summer pavilion)'], ['Location', 'Kensington Gardens, London, UK'], ['Material', 'Steel; transparent and translucent panels'], ["Area", "310 m²"]],
    metaCite: ['archdaily2013serp', 'serpentineOfficial', 'pritzkerBio'],
    images: ['serpE', 'serpI', 'serpG'],
    sections: [
      ['Project overview', 'A temporary summer pavilion for the Serpentine Gallery in Kensington Gardens, London, designed in 2002 by Toyo Ito with the engineer Cecil Balmond and Arup.', ['serpentineOfficial', 'archdaily2013serp', 'jodidio2011']],
      ['Architectural concept', 'What appears to be a complex, random pattern of lines is derived from an algorithm: a cube that expanded as it rotated.', ['archdaily2013serp', 'serpentineOfficial']],
      ["From rule to building, step by step", "1. Start with a cube, the simplest box.\n2. Let it grow while it turns. Every step leaves new lines behind.\n3. The lines cross each other and divide the surface into triangles and trapezoids.\n4. Some of these fields are transparent, others translucent. The result looks random, but it follows a rule.", [C, 'archdaily2013serp']],
      ['Form and space', 'The intersecting lines form triangles and trapezoids over roof and walls. Some fields are transparent, others translucent, so light and shadow change continuously inside.', ['archdaily2013serp']],
      ["A feeling of movement", "The published description says that the play of transparency and translucency gave a sense of motion repeated without end. The building stands still, but the eye keeps moving.", ['archdaily2013serp', C]],
      ['Structure and materials', 'The pavilion is built in steel. In the exhibition\'s reading, the pattern itself is the structure: there is no hierarchy of column, beam and wall.', ['archdaily2013serp', C]],
      ['Architectural significance', 'Form emerges from a process rather than a composition — read here as a reference point for digital and experimental architecture at the start of the 21st century, and as a product of collaboration between architect and engineer.', [C, 'jodidio2011']],
      ["What the jury saw", "The Pritzker jury named this pavilion, together with the Tama Art University Library and the Municipal Funeral Hall in Gifu, among Ito’s inspiring spaces that show his understanding of people and their activities.", ['pritzkerJury']],
      ["Think about this", "If a rule draws the building, what is left for the architect to decide? Change the sliders on the model and see which result you would choose, and why.", [C]],
      ['About the interactive model', 'The model in this gallery uses a simplified rule (nested inscribed quadrilaterals) inspired by the published principle. It does NOT reproduce the original algorithm or the actual pavilion pattern.', [C]],
    ],
  },

  winds: {
    title: 'Tower of Winds', kicker: 'Gallery 04 — Zone A',
    meta: [['Architect', 'Toyo Ito'], ['Year', '1986'], ['Location', 'Near Yokohama Station, Nishi-ku, Yokohama, Japan'], ['Function', 'Houses water tanks serving the air-conditioning of an underground mall'], ['Size', '21 m high cylindrical surface'], ['Award', 'Edwin Guth Memorial Award of Excellence, Illuminating Engineering Society, 1987'], ["Commission", "Won in a competition"]],
    metaCite: ['naja2013'],
    images: ['winds', 'windsPlan'],
    sections: [
      ['Project overview', 'Completed in 1986 near Yokohama Station, the tower houses water tanks for the air-conditioning of an underground shopping mall. Ito wrapped it in a 21 m high cylindrical skin.', ['naja2013']],
      ["From machine to landmark", "Ito won the project in a competition. The task was purely technical: a tower for the machinery of a shopping mall, standing above it beside the railway station. He turned it into a landmark that greets travellers when they arrive in the city.", ['naja2013']],
      ['Architectural concept', 'At night the tower becomes active: two computers sensing wind and noise levels powered 1,280 lamps, 12 neon rings and 30 floodlights at its base. The neon rings responded to the wind, the lamps to the surrounding sound.', ['naja2013']],
      ["How the light works", "SOUND: the small lamps change colour with the sounds around the tower.\nWIND: the neon rings ripple with the wind of the city.\nNO FIXED PATTERN: nothing is repeated like a film. The light shows directly what is happening around the tower at that moment.", ['naja2013']],
      ['Form and space', 'By day the perforated aluminium skin reflects the city; at night it dissolves into changing light. The tower is less an object than a changing phenomenon.', ['naja2013', C]],
      ['Structure and materials', 'Perforated aluminium panels and reflective surfaces surround a steel core. The construction drawings (Fig. 8) show repeated levels of a triangulated frame.', ['naja2013', C]],
      ['Architectural significance', 'The tower can be read as architecture as an interface between the invisible flows of the city — air, sound, information — and human perception, a theme Ito explored in his essays on the electronic city.', [C, 'ito2011']],
      ["Technology and nature together", "The source describes a symbolic relationship between nature and the installation, and a dialogue with the city. The Pritzker jury names the Tower of Winds as an example of Ito’s buildings that contain new technological inventions.", ['naja2013', 'pritzkerJury']],
      ["Think about this", "We cannot see wind or noise, but this tower shows them. What else in your city could a building make visible?", [C]],
      ['About the installation', 'The miniature here is a conceptual digital interpretation. Its light behaviour is simulated in the browser; it does not reproduce the original control programme.', [C]],
    ],
  },

  tama: {
    title: 'Tama Art University Library', kicker: 'Gallery 04 — Zone B',
    meta: [['Architect', 'Toyo Ito & Associates, Architects'], ['Structural engineer', 'Sasaki Structural Consultants'], ['Year', '2007'], ['Location', 'Hachiōji campus, Tokyo, Japan'], ['Structure', 'Arches of steel plate covered with concrete; spans 1.8–16 m, width 200 mm'], ["Size", "Two storeys · total floor area 5,639 m²"], ["Client", "Tama Art University"]],
    metaCite: ['arch2o', 'pollock2008', 'tamabi', 'croquis147'],
    images: ['tamaE', 'tamaI', 'tamaS'],
    sections: [
      ['Project overview', 'The university library on the Hachiōji campus of Tama Art University was designed by Toyo Ito and completed in 2007.', ['tamabi', 'pollock2008', 'croquis147']],
      ["From a buried library to a field of arches", "Ito’s first idea was to put the library under the ground, with a one-storey meeting place on top. The university wanted a normal building of three or four storeys, and existing underground installations made a full excavation impossible. So Ito turned the idea around and brought the “grotto” above the ground.", ['pollock2008']],
      ['Architectural concept', 'Instead of rooms and columns, a field of arches carries the building — each one different. According to Architectural Record, caves rather than compression structures were the architect\'s inspiration.', ['pollock2008']],
      ['Form and space', 'The ground floor is a continuous concrete surface that follows the natural slope of the site. Without internal partitions, space flows freely and continues visually into the campus through the glazed arches.', ['pollock2008', 'tamabi', C]],
      ["Ground floor: a place to pass through", "The first thought was a wide, open gallery that people could use as a shortcut across the campus. Today the sloping floor holds a gallery for exhibitions and events, an area with a large screen, a bar for watching films, and a long glass table with the newest magazines.", ['arch2o', 'tamabi']],
      ["Upper floor: a place to stay", "A curving concrete stair leads up to the reading room. Here the floor is level, so that book trolleys can move. Low shelves and study desks of different shapes stand under the arches, and the ceiling rises gently to let in soft light from the north. About 100,000 books are on open shelves.", ['pollock2008', 'arch2o', 'tamabi']],
      ['Structure and materials', 'The arches are steel plates covered with concrete. Their spans vary from 1.8 to 16 m while their width is kept at 200 mm.', ['arch2o']],
      ["Why the arches cross", "In plan the arches follow curved lines that cross at several points. At the crossings they support each other. This is why they can be very slender at the base and still carry the heavy floor full of books above. The crossings also divide the space softly into zones, without walls.", ['arch2o', C]],
      ["Walking under the arches", "The view changes as you walk: sometimes the arches feel like a cloister full of daylight, sometimes like a tunnel whose end you cannot see.", ['arch2o']],
      ['Architectural significance', 'One simple structural element, varied in size, produces a spatial field rather than a sequence of rooms — repetition without monotony, structure as atmosphere.', [C]],
      ["Think about this", "In this library nobody tells you where to sit or walk. How does the shape of a space guide you without signs or walls?", [C]],
      ['About the installation', 'The arch field in this zone is a conceptual installation inspired by the principle (grid of arches with varying spans). It does not reproduce the actual geometry; the real grid lines are curved.', [C]],
    ],
  },

  reflection: {
    title: 'Your reflection and the conclusion', kicker: 'Final Reflection',
    meta: [['Period covered', '1976 – 2007'], ['Projects', '6']],
    images: [],
    sections: [
      ['What you are asked to do', "This is the last room. You have seen six projects; now it is your turn to say what you think.\nThe question: which idea matters most in Toyo Ito’s architecture — FORM, SPACE or ENVIRONMENT?\n1. Read the three panels on the wall: FORM, SPACE and ENVIRONMENT.\n2. Go to the round table in the middle of the room, press E and choose one of the three.\n3. Explain your choice in one or two sentences to your group: which project convinced you, and why?\nThere is no right or wrong answer.", [C]],
      ['The three ideas in simple words', "FORM is the shape of a building and the way it is made.\nSPACE is what is between the walls: how you move, meet others and feel inside.\nENVIRONMENT is everything around the building: light, wind, sound, nature, technology and the city.", [C]],
      ['Form', 'Across the six projects form moves from enclosure (White U) to membrane (Silver Hut), to phenomenon (Tower of Winds), to structure (Sendai), to rule (Serpentine) and to field (Tama).', [C]],
      ['Space', 'Space is read as flexible and permeable: rooms dissolve into continuous fields, and walls give way to gradients of light, structure and use.', [C, 'pritzkerJury']],
      ['Environment', 'Technology and nature are not opposites in Ito\'s work: technology makes buildings sensitive to their surroundings, and nature serves as a model for fluid systems.', [C, 'turnbull2012', 'ito2011', 'pritzkerBio']],
      ['Inside and outside', 'Through transparency and openness, the projects create in-between spaces where interior and exterior are in continuous dialogue.', [C]],
      ['Contribution of this exhibition', 'A virtual gallery can make these ideas experiential: the visitor perceives curvature, transparency, repetition and light directly, and can manipulate conceptual models to understand the relationship between rule, structure and space.', [C]],
      ["Questions for discussion", "Which of the six projects would you like to visit in reality, and what would you look at first?\nWhat changed between the closed White U (1976) and the open Tama Library (2007)? What stayed the same?\nWhich of Ito’s ideas could be used in a building in your own city?", [C]],
    ],
  },

  research: {
    title: 'About the exhibition', kicker: 'BEYOND FORM — Research foundation',
    meta: [['Course', 'Comparative History of Contemporary Architecture'], ['Research topic', 'Form, Space and Toyo Ito'], ['Medium', 'Browser-based 3D virtual museum (three.js / WebGL / Web Audio)'], ['Content status', 'Educational project — every description carries a visible source']],
    images: [],
    sections: [
      ['Main research question', 'How can the architectural concepts of Toyo Ito be communicated and explored through an immersive virtual environment?', [C]],
      ['How the exhibition investigates Ito\'s architecture', 'Comparative architectural analysis of six projects in chronological order (1976–2007) · form and spatial organisation · structural experimentation · transparency · technology and nature · human spatial experience · immersive digital interpretation through walkable galleries and interactive conceptual models.', [C]],
      ['Historical frame', 'The six projects span Ito\'s career from his first houses in Tokyo to the public buildings of the 2000s, the period for which he received the RIBA Royal Gold Medal (2006) and the Pritzker Architecture Prize (2013).', ['pritzkerBio', 'pritzkerJury']],
      ['Theoretical frame', 'The exhibition follows two lines that run through Ito\'s own writing and lectures: architecture modelled on the fluid systems of nature, and architecture shaped by media and the electronic city.', ['turnbull2012', 'ito2011', 'pritzkerBio']],
      ['Academic and bibliographic foundations', 'The texts are based on verified architectural books and monographs, Ito\'s published writings, architectural journals and the official documentation of the institutions involved (the Pritzker Architecture Prize, the Serpentine Galleries, Tama Art University and the Toyo Ito Museum of Architecture). Every description in the museum shows a short source line; the full references for each project open with VIEW REFERENCES, and Menu → Sources & bibliography lists the complete bibliography (Chicago style) with the verification status of each source.', ['maffei2002', 'phaidon2009', 'witte2002', 'jodidio2011', 'pritzkerBio']],
      ['Facts and interpretation', 'Documented facts are cited to their source. Readings that belong to this exhibition are marked "Curatorial interpretation", followed by the sources they build on. Books whose passages could not be checked are cited only for general context, never with page numbers or quotations.', [C]],
      ['Honesty of representation', 'All 3D installations and the museum building itself are original, conceptual interpretations — none is a reconstruction of a Toyo Ito building. Photographs and drawings are credited separately (Sources, section D); their original rights holders are still to be identified.', [C]],
    ],
  },
};
export const ROOM_INFO = { atrium: 'intro', g1: 'compare01', g2: 'sendai', g3: 'serpentine', g4a: 'winds', g4b: 'tama', refl: 'reflection' };

// ---------------------------------------------------------------------
// SHORT WALL TEXTS (printed on the 3D panels — keep them short)
// cite: reference ids printed as a short source line under the text
// ---------------------------------------------------------------------
export const WALL = {
  intro: {
    kicker: 'INTRODUCTION', title: 'Toyo Ito', meta: 'b. 1941, Seoul · Pritzker Prize 2013',
    body: ['Trained at the University of Tokyo and in the office of Metabolist architect Kiyonori Kikutake, Toyo Ito founded his studio in 1971.',
      'The Pritzker jury praised his synthesis of structure, space and form and his sensitivity to landscape.',
      'This exhibition follows six projects (1976–2007) through four galleries.'],
    cite: ['pritzkerBio', 'pritzkerJury'] },
  howto: {
    kicker: 'VISITOR INFORMATION', title: 'The Route',
    body: ['01  The Origins of Form — White U, Silver Hut', '02  Structure and Transparency — Sendai Mediatheque', '03  Geometry and Experimentation — Serpentine Pavilion 2002', '04  Architecture and Environment — Tower of Winds, Tama Library', '05  Final Reflection',
      'Press E near a panel or model for more. M opens the map, T starts the guided tour.'],
  },
  whiteU: { kicker: '1976 · NAKANO, TOKYO', title: 'White U', meta: 'Toyo Ito · house for his sister · demolished 1997',
    body: ['An introverted, U-shaped house: its openings face an inner court, not the street.', 'Inside, the bend of one continuous white space — not walls — creates distinct places, and light describes the interior.'],
    bullets: ['Enclosure', 'Void at the centre', 'Light as material'], cite: ['stott2013', 'pritzkerBio', 'wronski2013'] },
  silverHut: { kicker: '1984 · NAKANO, TOKYO', title: 'Silver Hut', meta: 'Toyo Ito · own house · recreated at Imabari',
    body: ['Ito\'s own house, built next to White U.', 'It continues his experiments with how light enters a building — but opens up, with a light roof structure and filtering surfaces instead of a closed shell.'],
    bullets: ['Lightness', 'Filtered light', 'Openness'], cite: ['wronski2013', 'pritzkerBio'] },
  compare01: { kicker: 'COMPARISON', title: 'From Enclosure to Openness',
    cols: [['WHITE U · 1976', 'Introverted\nOpenings to the court\nLight as a rare event'], ['SILVER HUT · 1984', 'Light construction\nOpens outward\nLight filtered, diffuse']],
    cite: [C, 'stott2013', 'wronski2013'] },
  sendai: { kicker: '2001 · SENDAI', title: 'Sendai Mediatheque', meta: 'Toyo Ito & Associates · engineer Mutsuro Sasaki',
    body: ['A media centre reduced to three elements: PLATES, TUBES and SKIN.', 'Thirteen steel lattice tubes penetrate honeycomb steel floor plates, carrying the building and holding movement, light and services.'],
    bullets: ['Structure as space', 'Free open plan', 'Transparency'], cite: ['pritzkerBio', 'sasaki2002', 'witte2002'] },
  sendaiElems: { kicker: 'ANALYSIS', title: 'Plates · Tubes · Skin',
    cols: [['PLATE', 'Honeycomb steel\nslab with concrete\nfree floor field'], ['TUBE', 'Steel lattice\nstructure + movement\n+ light + services'], ['SKIN', 'Glazed facade\nseparates inside\nfrom outside']],
    cite: ['witte2002', 'sasaki2002', 'pritzkerBio'] },
  sendaiModel: { kicker: 'INTERACTIVE INSTALLATION', title: 'Conceptual Model', meta: 'Not a replica — an educational abstraction',
    body: ['Walk around and under the model. Use the console to highlight the structure, toggle the skin and open the exploded view.'] },
  transparency: { kicker: 'THEME', title: 'Transparency',
    body: ['In Sendai the facade does not hide structure or use. Glass, frosted partitions and open plates let views, light and movement pass through the building.'],
    cite: [C, 'witte2002'] },
  serpentine: { kicker: '2002 · LONDON', title: 'Serpentine Pavilion', meta: 'Toyo Ito and Cecil Balmond with Arup',
    body: ['A temporary pavilion whose seemingly random lines derive from an algorithm: a cube that expanded as it rotated.', 'The lines form triangles and trapezoids, transparent or translucent — light and shadow change all day.'],
    bullets: ['Rule → form', 'Pattern = structure', 'Light and shadow'], cite: ['archdaily2013serp', 'serpentineOfficial'] },
  serpNote: { kicker: 'HOW TO READ THE MODEL', title: 'A Rule, Not a Replica',
    body: ['The model uses a simplified rule inspired by the published principle: nested inscribed quadrilaterals. Change density, solid/open ratio and light at the console.', 'It does not reproduce the original algorithm.'],
    cite: [C] },
  winds: { kicker: '1986 · YOKOHAMA', title: 'Tower of Winds', meta: 'Toyo Ito · IES Edwin Guth Award 1987',
    body: ['A 21 m high skin of perforated aluminium around a tower of water tanks for an underground mall.', 'At night two computers turned wind and noise into light: 1,280 lamps, 12 neon rings, 30 floodlights.'],
    bullets: ['Architecture as interface', 'Light as information'], cite: ['naja2013'] },
  windsNote: { kicker: 'INSTALLATION', title: 'A Responsive Miniature',
    body: ['A conceptual digital interpretation. Adjust wind, sound and atmosphere at the console and watch the skin respond.', 'Light behaviour is simulated; it is not the original control programme.'],
    cite: [C] },
  tama: { kicker: '2007 · HACHIŌJI, TOKYO', title: 'Tama Art University Library', meta: 'Toyo Ito & Associates',
    body: ['A field of arches — steel plate covered with concrete, each one different. The ground floor follows the slope of the site.', 'No rooms, no corridors: continuous space filled with daylight, open to the campus.'],
    bullets: ['Repetition', 'Continuity', 'Landscape'], cite: ['pollock2008', 'arch2o'] },
  tamaNote: { kicker: 'INSTALLATION', title: 'Walk the Arch Field',
    body: ['The arches around you vary in span on a grid — a conceptual installation inspired by the principle, not the actual geometry (the original grid lines are curved).'],
    cite: [C, 'arch2o'] },
  // ---- additional analysis panels
  whiteUAn: { kicker: 'ANALYSIS', title: 'The Court as Axis',
    body: ['The house turns its openings toward the inner court rather than the street.', 'In this reading the court is the compositional centre, and light — not doors — gives the curved interior its rhythm.'],
    cite: ['wronski2013', 'stott2013', C] },
  silverLayers: { kicker: 'READING THE MODEL · SILVER HUT', title: 'Three Layers (curatorial reading)',
    cols: [['SUPPORT', 'A grid of columns\ncarries the roofs'], ['ROOF FRAME', 'Light steel frames\nshallow roofs'], ['SKIN', 'Filtering surfaces\nshade, not wall']],
    cite: [C, 'maffei2002'] },
  sendaiFacts: { kicker: 'PROJECT DATA', title: 'Sendai Mediatheque',
    body: ['Completed 2001 · Sendai, Miyagi, Japan.', 'Structural engineer: Mutsuro Sasaki.', 'Floor plates of honeycomb steel with concrete, penetrated by 13 tubes.'],
    bullets: ['Plates', 'Tubes', 'Skin'], cite: ['pritzkerBio', 'sasaki2002'] },
  sendaiRead: { kicker: 'READING', title: 'Structure Becomes Space',
    body: ['The tubes are not hidden inside walls: they are the places of vertical movement, light and air.', 'With no fixed walls, every floor stays a free field.'],
    cite: [C, 'witte2002'] },
  serpFacts: { kicker: 'PROJECT DATA', title: 'Serpentine Pavilion 2002',
    body: ['Kensington Gardens, London · temporary summer pavilion.', 'Toyo Ito with engineer Cecil Balmond and Arup: an algorithm of a cube expanding as it rotates.', 'Steel; fields of triangles and trapezoids, transparent or translucent.'],
    cite: ['serpentineOfficial', 'archdaily2013serp'] },
  compareSS: { kicker: 'COMPARISON', title: 'Structure: Organiser → Pattern',
    cols: [['SENDAI · 2001', 'Structure organises\nspace and movement\ntubes in a free field'], ['SERPENTINE · 2002', 'Structure is pattern\nlines from an\nalgorithm']],
    cite: [C, 'witte2002', 'archdaily2013serp'] },
  windsLevels: { kicker: 'SECTION READING', title: 'Levels of the Tower',
    body: ['Inside: a steel core with reflective surfaces.', 'Outside: perforated aluminium, with neon rings and lamps behind it.', 'By day a quiet cylinder; at night a changing field of light.'],
    cite: ['naja2013'] },
  windsIdea: { kicker: 'IDEA', title: 'Unpredictable Architecture',
    body: ['Wind and city noise, read by computers, drove the lighting: the tower was never the same twice.', 'Architecture becomes an interface between people, technology and the environment.'],
    cite: ['naja2013', C] },
  tamaFacts: { kicker: 'PROJECT DATA', title: 'Tama Library',
    body: ['Hachiōji campus, Tokyo · completed 2007.', 'Arches of steel plate covered with concrete; spans 1.8–16 m, width 200 mm.', 'The ground floor follows the slope of the site.'],
    cite: ['arch2o', 'pollock2008', 'tamabi'] },
  tamaCave: { kicker: 'READING', title: 'A Modern Cave',
    body: ['Caves, not compression structures, inspired the design.', 'Thin arches create continuous, sheltering space; glazed openings bring the campus and daylight inside.'],
    cite: ['pollock2008', C] },
  compareST: { kicker: 'COMPARISON', title: 'Tubes and Arches',
    cols: [['SENDAI TUBES', 'Vertical\nstructure + services\nfree floor plates'], ['TAMA ARCHES', 'Horizontal rhythm\nstructure = space\nfloor follows terrain']],
    cite: [C, 'witte2002', 'pollock2008'] },
  form: { kicker: "IDEA 1 OF 3", title: "FORM", body: ["The shape of a building and the way it is made.", "In Ito’s work the form changes every time: a closed shell (White U), a light roof (Silver Hut), changing light (Tower of Winds), tubes (Sendai), a rule (Serpentine), a field of arches (Tama).", "Is this the idea you will choose?"], cite: [C] },
  space: { kicker: "IDEA 2 OF 3", title: "SPACE", body: ["What is between the walls: how you move, meet others and feel inside.", "Rooms become open fields. Light, structure and use mark the places instead of walls, and inside and outside come closer.", "Is this the idea you will choose?"], cite: [C, 'pritzkerJury'] },
  env: { kicker: "IDEA 3 OF 3", title: "ENVIRONMENT", body: ["Everything around the building: light, wind, sound, nature, technology and the city.", "Technology makes the building sensitive to its surroundings; nature is a model for fluid, changing architecture.", "Is this the idea you will choose?"], cite: [C, 'turnbull2012', 'naja2013'] },
  task: { kicker: 'YOUR TASK IN THIS ROOM', title: 'Which idea matters most in Ito’s work?', meta: 'Choose one: FORM, SPACE or ENVIRONMENT. There is no right or wrong answer.',
    cols: [['1 · READ', 'the three panels on the wall behind this screen'], ['2 · CHOOSE', 'at the round table: press E and pick one idea'], ['3 · EXPLAIN', 'to your group: which project convinced you, and why?']] },
  conclusion: { kicker: 'CONCLUSION', title: 'Beyond Form',
    body: ['Across three decades Ito replaces the idea of architecture as a solid object with architecture as experience: light, permeable, responsive.', 'His buildings seek to coexist with nature, technology and people.'],
    cite: [C, 'pritzkerJury', 'turnbull2012'] },
};

// timeline entries for the reflection room
export const TIMELINE = [
  [1941, 'Born in Seoul'], [1965, 'Graduates, University of Tokyo'], [1971, 'Founds URBOT studio'],
  [1976, 'White U'], [1984, 'Silver Hut'], [1986, 'Tower of Winds'], [2001, 'Sendai Mediatheque'],
  [2002, 'Serpentine Pavilion'], [2007, 'Tama Art Univ. Library'], [2013, 'Pritzker Prize'],
];

// project ↔ concept links (curatorial interpretation, weight 1–3)
export const CONCEPT_LINKS = {
  concepts: ['FORM', 'SPACE', 'ENVIRONMENT'],
  projects: [
    ['White U', 1976, [3, 2, 1]], ['Silver Hut', 1984, [2, 2, 2]], ['Tower of Winds', 1986, [1, 0, 3]],
    ['Sendai Mediatheque', 2001, [2, 3, 2]], ['Serpentine Pavilion', 2002, [3, 2, 1]], ['Tama Library', 2007, [2, 3, 2]],
  ],
};

// the three answers offered at the reflection station (curatorial wording)
export const REFLECTION = {
  FORM: { text: 'The shape of a building and the way it is made.', see: 'Look again at: White U and the Serpentine Pavilion.', ask: 'Discuss: does the form come first, or does it follow from the way people live in the building?' },
  SPACE: { text: 'What is between the walls: how you move, meet others and feel inside.', see: 'Look again at: Sendai Mediatheque and Tama Library.', ask: 'Discuss: what makes a place feel free, even when many people use it?' },
  ENVIRONMENT: { text: 'Everything around the building: light, wind, sound, nature, technology and the city.', see: 'Look again at: Tower of Winds and Silver Hut.', ask: 'Discuss: should a building react to its surroundings, or protect us from them?' },
};

// guided tour: position, look target, narration
export const TOUR = [
  { room: 'atrium', p: [0, 9.5], look: [0, 0], title: 'Entrance Atrium', text: 'A circular, daylit atrium around a lattice column of light. The museum is a loop of rooms around an open courtyard — like White U, the building turns around a void.' },
  { room: 'atrium', p: [-4.6, -1.0], look: [-6.6, -4.6], title: 'Introduction', text: 'Who is Toyo Ito? Press E on the panel to open the full introduction and the research questions.' },
  { room: 'g1', p: [-35.4, -5.5], look: [-39, -5.5], title: 'White U (1976)', text: 'A curved, enclosed white house around a court. Note the quiet light and the curved walls of this gallery.' },
  { room: 'g1', p: [-28.4, -6.2], look: [-25, -6.2], title: 'Silver Hut (1984)', text: 'Light steel vaults and perforated metal: from enclosure to openness.' },
  { room: 'g1', p: [-32, -9.6], look: [-32, -12.8], title: 'Comparison', text: 'How did Ito\'s approach evolve between 1976 and 1984?' },
  { room: 'g2', p: [-21, -31.8], look: [-21, -40.5], pitch: 0.12, title: 'Sendai Mediatheque — model', text: 'Plates, tubes and skin. Use the console in front of you to explore the structure and the exploded view.' },
  { room: 'g2', p: [-22, -49.8], look: [-22, -54], title: 'Sendai Mediatheque — drawings', text: 'Photographs and the structural diagram of the real building.' },
  { room: 'g3', p: [17.2, -36.4], look: [20, -44.5], pitch: -0.1, title: 'Serpentine Pavilion 2002', text: 'Geometry generated by a rule. Change density, solid/open ratio and light at the console.' },
  { room: 'g4a', p: [16.4, -18.6], look: [20, -22], pitch: 0.1, title: 'Tower of Winds (1986)', text: 'A dark room for a building that existed mainly at night. Adjust wind and sound to see the skin respond.' },
  { room: 'g4b', p: [20, -13.4], look: [21, -4], title: 'Tama Art University Library (2007)', text: 'Walk through the arch field: one element, varied spans, continuous space and daylight.' },
  { room: 'refl', p: [24, 11.2], look: [24, 17.4], title: 'Final Reflection — timeline', text: 'The last room. Look back at the six works from 1976 to 2007, then answer one question at the round table behind you.' },
  { room: 'refl', p: [22.2, 13.6], look: [28.5, 9.5], title: 'Form · Space · Environment', text: 'Your task: read the three panels, then go to the round table, press E and choose the idea that matters most to you: form, space or environment. There is no right or wrong answer.' },
];
