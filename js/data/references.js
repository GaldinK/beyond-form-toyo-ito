// =====================================================================
// REFERENCES — the single bibliography of the museum.
//
// Every visible short citation (3D wall panels, information windows,
// READ sections, model explorer, About the exhibition) and every
// VIEW REFERENCES / SOURCES panel is generated from this file, through
// the reference ids below. Edit a reference here and it changes everywhere.
//
// Style: Chicago Manual of Style, notes-and-bibliography (bibliography form).
//
// VERIFICATION LEVELS (shown to visitors in the reference panels)
//   'content'    — the cited statements were checked against the text of
//                  the page/article itself (online, Dec 2026).
//   'excerpt'    — checked against the publisher's / institution's own
//                  description or abstract; the full text was not read.
//   'catalogue'  — author, title, publisher, year and ISBN were verified in
//                  library catalogues (CCA, NDL, CiNii, WorldCat and others).
//                  The book is a recognised source on the subject, but the
//                  specific passages were NOT checked: no page numbers are
//                  given and no direct quotations are taken from it.
//
// Category: A books & monographs · B articles & architectural journals ·
//           C official / institutional · D image & drawing credits
// =====================================================================

export const CURATORIAL = 'cur';   // marker for curatorial interpretation

export const REFS = {
  // ------------------------------------------------------------------ A
  turnbull2012: {
    cat: 'A', short: 'Turnbull, <i>Toyo Ito: Forces of Nature</i> (2012)',
    full: 'Turnbull, Jessie, ed. <i>Toyo Ito: Forces of Nature</i>. New York: Princeton Architectural Press, 2012.',
    isbn: '978-1-61689-101-5 (paperback); e-book 978-1-61689-163-3',
    pages: '144 pp.',
    url: 'https://www.cca.qc.ca/en/search/details/library/publication/785071818', urlLabel: 'Library record (Canadian Centre for Architecture)',
    level: 'catalogue',
    note: 'Based on Ito’s 2009 Kassler Lecture at the Princeton University School of Architecture; closes with Ito’s afterword on “Home for All” after the 2011 earthquake and tsunami.',
    supports: 'Ito’s understanding of nature as a model for architecture; his development across the projects shown (general context).',
  },
  ito2011: {
    cat: 'A', short: 'Ito, <i>Tarzans in the Media Forest</i> (2011)',
    full: 'Ito, Toyo. <i>Tarzans in the Media Forest</i>. Selected and introduced by Thomas Daniell. Architecture Words 8. London: AA Publications, 2011.',
    isbn: '978-1-902902-90-6',
    pages: '187 pp.',
    url: 'https://ndlsearch.ndl.go.jp/en/books/R100000002-I031968353', urlLabel: 'Library record (National Diet Library, Japan)',
    level: 'catalogue',
    note: 'Anthology of Ito’s own essays in English translation. Catalogue records give 2011 (NDL) and 2010; the 2011 date is used here.',
    supports: 'Ito’s published writings on architecture, media and the electronic city — background to the Tower of Winds and to the idea of a light, fluid architecture.',
  },
  maffei2002: {
    cat: 'A', short: 'Maffei, <i>Toyo Ito: Works, Projects, Writings</i> (2002)',
    full: 'Maffei, Andrea, ed. <i>Toyo Ito: Works, Projects, Writings</i>. Documenti di architettura 137. Milan: Electa, 2002.',
    isbn: '978-1-904313-01-4',
    pages: '361 pp.',
    url: 'https://cca.qc.ca/en/search/details/library/publication/50991051', urlLabel: 'Library record (Canadian Centre for Architecture)',
    level: 'catalogue',
    note: 'Monograph with a catalogue of works, selected writings, biography and bibliography. Some resellers name Phaidon as publisher; library records name Electa.',
    supports: 'Monographic coverage of the works from 1971 to 2001 (White U, Silver Hut, Tower of Winds, Sendai Mediatheque).',
  },
  phaidon2009: {
    cat: 'A', short: 'Ito et al., <i>Toyo Ito</i> (Phaidon, 2009)',
    full: 'Ito, Toyo. <i>Toyo Ito</i>. Introduction by Riken Yamamoto; essays by Dana Buntrock and Taro Igarashi. London: Phaidon, 2009.',
    isbn: '978-0-7148-4505-0 (hardcover); paperback reprint 2014: 978-0-7148-6860-8',
    url: 'https://ci.nii.ac.jp/ncid/BA90712498', urlLabel: 'Library record (CiNii Books)',
    level: 'catalogue',
    note: 'Some catalogues list Buntrock and Igarashi as authors; the Phaidon record lists Ito with their essays.',
    supports: 'Monographic overview of Ito’s career up to Tama Art University Library (2007).',
  },
  witte2002: {
    cat: 'A', short: 'Witte and Kobayashi, <i>CASE: Toyo Ito, Sendai Mediatheque</i> (2002)',
    full: 'Witte, Ron, and Hiroto Kobayashi, eds. <i>CASE: Toyo Ito, Sendai Mediatheque</i>. Munich: Prestel; Cambridge, MA: Harvard University Graduate School of Design, 2002.',
    isbn: '978-3-7913-2537-8',
    pages: '120 pp.',
    url: 'https://www.cca.qc.ca/en/search/details/library/publication/57143904', urlLabel: 'Library record (Canadian Centre for Architecture)',
    level: 'catalogue',
    note: 'A book-length case study devoted entirely to the Sendai Mediatheque (Harvard GSD CASE series).',
    supports: 'Design, structure (plates, tubes, skin) and programme of the Sendai Mediatheque.',
  },
  jodidio2011: {
    cat: 'A', short: 'Jodidio, <i>Serpentine Gallery Pavilions</i> (2011)',
    full: 'Jodidio, Philip. <i>Serpentine Gallery Pavilions</i>. Cologne: Taschen, 2011.',
    isbn: '978-3-8365-2613-5',
    url: 'https://cca.qc.ca/en/search/details/library/publication/744544525', urlLabel: 'Library record (Canadian Centre for Architecture)',
    level: 'catalogue',
    note: 'Documents the Serpentine Gallery summer pavilions of the first decade, including the 2002 pavilion by Toyo Ito with Cecil Balmond and Arup. Multilingual edition (English, French, German).',
    supports: 'The 2002 Serpentine Gallery Pavilion in the context of the pavilion series.',
  },

  // ------------------------------------------------------------------ B
  sasaki2002: {
    cat: 'B', short: 'Sasaki, “Sendai Mediatheque, Japan” (2002)',
    full: 'Sasaki, Mutsuro. “Sendai Mediatheque, Japan.” <i>Structural Engineering International</i> 12, no. 3 (2002): 146–48.',
    doi: '10.2749/101686602777965315',
    pages: '146–48 (article extent, from the bibliographic record)',
    url: 'https://structurae.net/en/literature/journal-article/sendai-mediatheque-japan', urlLabel: 'Bibliographic record (Structurae)',
    level: 'excerpt',
    note: 'Written by the project’s structural engineer, in the journal of the International Association for Bridge and Structural Engineering (IABSE). The abstract describes flat slabs (plates) pierced by 13 tree-like steel tubes; the full article was not read.',
    supports: 'Structure of the Sendai Mediatheque: plates and 13 tubes; Mutsuro Sasaki as structural engineer.',
  },
  pollock2008: {
    cat: 'B', short: 'Pollock, <i>Architectural Record</i> (2008)',
    full: 'Pollock, Naomi. “New Library, Tama Art University.” <i>Architectural Record</i>, January 19, 2008.',
    url: 'https://www.architecturalrecord.com/articles/8070-new-library-tama-art-university', urlLabel: 'Architectural Record (online)',
    level: 'content',
    note: 'Article title as given in the publisher’s URL. States that the ground floor follows the natural slope of the land, that each concrete arch is different, and that caves rather than compression structures inspired the design.',
    supports: 'Tama Art University Library: sloping ground floor, arches, the “cave” idea.',
  },
  stott2013: {
    cat: 'B', short: 'Stott, “AD Classics: White U,” <i>ArchDaily</i> (2013)',
    full: 'Stott, Rory. “AD Classics: White U / Toyo Ito.” <i>ArchDaily</i>, March 20, 2013.',
    url: 'https://www.archdaily.com/345857/ad-classics-white-u-toyo-ito', urlLabel: 'ArchDaily',
    level: 'content',
    note: 'States that the house was commissioned by Ito’s sister after her husband’s death, and describes an introverted U-shaped plan separating the family from the outside world.',
    supports: 'White U: client, U-shaped introverted plan, completion 1976.',
  },
  wronski2013: {
    cat: 'B', short: 'Wronski, “AD Classics: Silver Hut,” <i>ArchDaily</i> (2013)',
    full: 'Wronski, Lisa. “AD Classics: Silver Hut / Toyo Ito.” <i>ArchDaily</i>, March 19, 2013.',
    url: 'https://www.archdaily.com/345849/ad-classics-silver-hut-toyo-ito', urlLabel: 'ArchDaily',
    level: 'content',
    note: 'States that White U had windows facing an inner courtyard rather than the street, and that the Silver Hut (Nakano, Tokyo) continued Ito’s experiments with how light enters buildings.',
    supports: 'Silver Hut location and its relation to White U; White U’s courtyard-facing windows; light as a design theme.',
  },
  naja2013: {
    cat: 'B', short: 'Naja, “AD Classics: Tower of Winds,” <i>ArchDaily</i> (2013)',
    full: 'Naja, Ramzi. “AD Classics: Tower of Winds / Toyo Ito.” <i>ArchDaily</i>, March 18, 2013.',
    url: 'https://www.archdaily.com/344664/ad-classics-tower-of-winds-toyo-ito', urlLabel: 'ArchDaily',
    level: 'content',
    note: 'States: 21 m cylindrical surface clad in perforated aluminium around a steel core; houses water tanks for the air-conditioning of an underground mall by Yokohama station; two computers sensing wind and noise powered 1,280 lamps, 12 neon rings and 30 floodlights; 1987 Edwin Guth Memorial Award of Excellence (Illuminating Engineering Society).',
    supports: 'Tower of Winds: function, cladding, size, responsive lighting, award.',
  },
  archdaily2013serp: {
    cat: 'B', short: '“Serpentine Gallery Pavilion 2002,” <i>ArchDaily</i> (2013)',
    full: '“Serpentine Gallery Pavilion 2002 / Cecil Balmond + Arup + Toyo Ito &amp; Associates, Architects.” <i>ArchDaily</i>, March 18, 2013.',
    url: 'https://www.archdaily.com/344319/serpentine-gallery-pavilion-2002-toyo-ito-cecil-balmond-arup', urlLabel: 'ArchDaily',
    level: 'content',
    note: 'No individual author is named. States that the seemingly random pattern derives from an algorithm of a cube that expanded as it rotated, and that the intersecting lines formed triangles and trapezoids, transparent or translucent.',
    supports: 'Serpentine Pavilion 2002: design team, algorithm, geometry of the panels.',
  },
  arch2o: {
    cat: 'B', short: '“Tama Art University Library,” <i>Arch2O</i> (n.d.)',
    full: '“Tama Art University Library | Toyo Ito &amp; Associates.” <i>Arch2O</i>, n.d.',
    url: 'https://www.arch2o.com/?p=193772', urlLabel: 'Arch2O',
    level: 'content',
    note: 'Online architecture magazine; no author or date shown. States that the arches are steel plates covered with concrete, that their spans vary from 1.8 to 16 m with a constant width of 200 mm, and names Sasaki Structural Consultants as structural engineers.',
    supports: 'Tama Art University Library: arch construction and span range.',
  },
  croquis147: {
    cat: 'B', short: '<i>El Croquis</i> 147 (2009)',
    full: '<i>Toyo Ito 2005–2009</i>. <i>El Croquis</i> 147. Madrid: El Croquis, 2009.',
    isbn: '978-84-88386-56-4',
    pages: '264 pp.',
    level: 'catalogue',
    note: 'Monographic issue of the architectural journal covering Ito’s works 2005–2009 (the period of Tama Art University Library). Content not checked at passage level.',
    supports: 'Further reading on Tama Art University Library and Ito’s work after 2005.',
  },

  // ------------------------------------------------------------------ C
  pritzkerBio: {
    cat: 'C', short: 'Pritzker Architecture Prize, “Biography: Toyo Ito” (2013)',
    full: 'The Pritzker Architecture Prize. “Biography: Toyo Ito.” 2013 Laureate. Chicago: The Hyatt Foundation, 2013.',
    url: 'https://www.pritzkerprize.com/biography-toyo-ito', urlLabel: 'pritzkerprize.com',
    level: 'content',
    note: 'States: born 1 June 1941 in Keijo (Seoul); graduated from the University of Tokyo in 1965; worked for Kiyonori Kikutake; founded Urban Robot (URBOT) in 1971, renamed Toyo Ito &amp; Associates, Architects in 1979; White U (1976) for his sister, demolished 1997; the Silver Hut at Imabari recreates his former Tokyo home of 1984; Sendai Mediatheque completed 2001 with honeycomb steel plates penetrated by 13 tubes; Serpentine Pavilion 2002; RIBA Royal Gold Medal 2006.',
    supports: 'Biographical facts and key dates for the six projects.',
  },
  pritzkerJury: {
    cat: 'C', short: 'Pritzker Architecture Prize, “Jury Citation” (2013)',
    full: 'The Pritzker Architecture Prize. “Jury Citation: Toyo Ito.” 2013 Laureate. Chicago: The Hyatt Foundation, 2013.',
    url: 'https://pritzkerprize.com/jury-citation-toyo-ito', urlLabel: 'pritzkerprize.com',
    level: 'content',
    note: 'The jury describes a body of work combining conceptual innovation with superbly executed buildings; names early works in standard industrial materials, the tubes of Sendai, the Tower of Winds as technological invention, Tama Library and the Serpentine Pavilion as inspiring spaces, the rebuilt Silver Hut and “Home-for-All”.',
    supports: 'Ito’s significance; the 2013 Pritzker Prize.',
  },
  britannica: {
    cat: 'C', short: 'Encyclopaedia Britannica, “Toyo Ito”',
    full: 'Encyclopaedia Britannica. “Toyo Ito.” Britannica.com, n.d.',
    url: 'https://www.britannica.com/biography/Toyo-Ito', urlLabel: 'britannica.com',
    level: 'excerpt',
    note: 'Reference entry: born 1 June 1941 in Seoul; White U (1976) built for his sister, demolished 1997. Only the published summary was checked.',
    supports: 'Biographical data; White U.',
  },
  serpentineOfficial: {
    cat: 'C', short: 'Serpentine Galleries, “Pavilion 2002”',
    full: 'Serpentine Galleries. “Serpentine Gallery Pavilion 2002, Toyo Ito and Cecil Balmond with Arup.” London: Serpentine Galleries, n.d.',
    url: 'https://www.serpentinegalleries.org/whats-on/serpentine-gallery-pavilion-2002-toyo-ito-and-cecil-balmond-arup/', urlLabel: 'serpentinegalleries.org',
    level: 'excerpt',
    note: 'Official page of the commissioning gallery. It credits Toyo Ito and Cecil Balmond with Arup and describes the pattern as derived from an algorithm of a cube expanding as it rotated. The page refused automated access; its text was checked through search-engine excerpts only.',
    supports: 'Serpentine Pavilion 2002: authorship and design principle.',
  },
  tamabi: {
    cat: 'C', short: 'Tama Art University, “Library”',
    full: 'Tama Art University. “Library.” Tokyo: Tama Art University, n.d.',
    url: 'https://www.tamabi.ac.jp/en/about/library/', urlLabel: 'tamabi.ac.jp',
    level: 'content',
    note: 'The university’s own page: the Hachiōji library was designed by Toyo Ito and opened in 2007; its first floor slopes gently from the front entrance and holds a gallery, a screen area and new magazines; about 100,000 books on open shelves on the second floor.',
    supports: 'Tama Art University Library: architect, sloping ground floor, use of the two floors.',
  },
  tima: {
    cat: 'C', short: 'Toyo Ito Museum of Architecture, Imabari',
    full: 'Toyo Ito Museum of Architecture, Imabari. Official website. Imabari: Imabari City, n.d.',
    url: 'https://www.tima-imabari.jp/about', urlLabel: 'tima-imabari.jp',
    level: 'content',
    note: 'Page “About TIMA” (Japanese). Museum on Ōmishima island, opened 2011. For the rebuilt Silver Hut it gives concrete columns at 3.6 m, steel beams, seven arched roofs of linked diamond frames, perforated aluminium, construction September 2010 to May 2011, the drawing archive and the 1986 Architectural Institute of Japan award.',
    supports: 'Silver Hut: present location, construction of the rebuilt house, use today, award.',
  },
};

// ---------------------------------------------------------------------
// D — PHOTOGRAPHY AND DRAWING CREDITS (kept separate from the sources)
// ---------------------------------------------------------------------
export const IMAGE_CREDITS_NOTE =
  'The photographs and drawings shown in the galleries were collected for this course project from previously published material. ' +
  'Their original photographers, draughtsmen and rights holders have NOT yet been identified. They are shown for educational purposes only and ' +
  'must be traced and credited (or replaced with licensed images) before any public use.';

// Research leads that were examined but are NOT cited, with the reason.
export const UNVERIFIED = [
  ['Frampton, Kenneth. <i>Modern Architecture: A Critical History</i>. 5th ed. London: Thames &amp; Hudson, 2020. ISBN 978-0-500-20444-3.',
    'Edition and ISBN verified, but whether and where the book discusses Toyo Ito could not be checked. Not cited.'],
  ['Balmond, Cecil, with Jannuzzi Smith. <i>Informal</i>. Edited by Christian Brensing. Munich: Prestel, 2002.',
    'Book by the Serpentine 2002 engineer. Publisher and year verified (WorldCat); ISBN not confirmed and coverage of the pavilion not checked. Not cited.'],
  ['<i>Toyo Ito 2001–2005: Beyond Modernism</i>. <i>El Croquis</i> 123. Madrid: El Croquis, 2005.',
    'Issue verified in library catalogues; no valid ISBN could be confirmed and the content was not checked. Not cited.'],
  ['ArchDaily, “AD Classics: Sendai Mediatheque” (Sveiven, 2011).',
    'Only the page metadata could be read; it gives 2000 as the project year, while the Pritzker biography gives completion in 2001. Not cited.'],
  ['Wikipedia articles on Toyo Ito and his buildings.', 'Used only to find primary sources; never cited.'],
];

// Which references belong to each project (VIEW REFERENCES panel).
export const PROJECT_REFS = {
  intro: ['pritzkerBio', 'pritzkerJury', 'britannica', 'turnbull2012', 'ito2011', 'phaidon2009', 'maffei2002', 'naja2013'],
  whiteU: ['stott2013', 'pritzkerBio', 'britannica', 'wronski2013', 'maffei2002', 'phaidon2009'],
  silverHut: ['wronski2013', 'pritzkerBio', 'tima', 'maffei2002', 'phaidon2009', 'pritzkerJury'],
  compare01: ['stott2013', 'wronski2013', 'pritzkerBio', 'tima'],
  sendai: ['witte2002', 'sasaki2002', 'pritzkerBio', 'maffei2002', 'phaidon2009', 'pritzkerJury'],
  sendaiModel: ['witte2002', 'sasaki2002'],
  serpentine: ['archdaily2013serp', 'serpentineOfficial', 'jodidio2011', 'pritzkerBio', 'phaidon2009', 'pritzkerJury'],
  winds: ['naja2013', 'ito2011', 'maffei2002', 'phaidon2009', 'pritzkerJury'],
  tama: ['pollock2008', 'arch2o', 'tamabi', 'croquis147', 'phaidon2009'],
  reflection: ['pritzkerJury', 'turnbull2012', 'ito2011', 'pritzkerBio'],
  research: ['pritzkerBio', 'pritzkerJury', 'turnbull2012', 'ito2011', 'maffei2002', 'phaidon2009'],
};

export const LEVEL_TEXT = {
  content: 'Content checked: the statements cited were verified on this page / article.',
  excerpt: 'Checked against the publisher’s or institution’s own summary or abstract; full text not read.',
  catalogue: 'Bibliographic details verified in library catalogues. Specific passages not checked — no page numbers or quotations are taken from it.',
};

const stripTags = (s) => s.replace(/<[^>]+>/g, '');

/** plain-text short citation line, e.g. for the 3D canvas panels */
const t = (s) => window.I18N.t(s);
export function citeText(cites) {
  if (!cites || !cites.length) return '';
  const cur = cites.includes(CURATORIAL);
  const refs = cites.filter(c => c !== CURATORIAL && REFS[c]).map(c => stripTags(REFS[c].short).replace(/&amp;/g, '&'));
  if (cur && !refs.length) return t('Curatorial interpretation — BEYOND FORM exhibition.');
  return t(cur ? 'Curatorial interpretation, based on:' : 'Source:') + ' ' + refs.join('; ') + '.';
}

/** HTML short citation with clickable references */
export function citeHTML(cites) {
  if (!cites || !cites.length) return '';
  const cur = cites.includes(CURATORIAL);
  const refs = cites.filter(c => c !== CURATORIAL && REFS[c]);
  const links = refs.map(c => `<button class="cite-link" data-ref="${c}" title="Full bibliographic details">${REFS[c].short}</button>`).join('; ');
  if (cur && !refs.length) return '<p class="cite cur"><span>Curatorial interpretation</span> — BEYOND FORM exhibition.</p>';
  return `<p class="cite${cur ? ' cur' : ''}"><span>${cur ? 'Curatorial interpretation, based on:' : 'Source:'}</span> ${links}.</p>`;
}
