/**
 * Demo content for the Nitin Sonawane Photography archive.
 * Every seeded record is illustrative and flagged `isPlaceholder`; replace it
 * with verified photographs, captions and press history before launch.
 * No real awards, venues or publication credits are asserted here.
 */

export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  editorialDescription: string;
  seoTitle: string;
  seoDescription: string;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    name: "Social Causes & Human Rights",
    slug: "social-causes",
    description:
      "Long-form reportage on dignity, livelihood and the people who carry the cost of change.",
    editorialDescription:
      "For more than three decades, the camera has been a way of staying with a story after the news cycle has moved on. These frames follow rural debt, displacement, education and the quiet labour that holds communities together.",
    seoTitle: "Social Causes & Human Rights — Nitin Sonawane Photography",
    seoDescription:
      "Documentary photographs on livelihood, migration, education and human rights from three decades of Indian photojournalism.",
  },
  {
    name: "Rural & Urban Life",
    slug: "rural-urban-life",
    description:
      "The everyday architecture of work, weather and belonging across Maharashtra and beyond.",
    editorialDescription:
      "Between the village and the city there is a daily negotiation — of water, wages, distance and belonging. This series records those ordinary hours with the patience they deserve.",
    seoTitle: "Rural & Urban Life — Nitin Sonawane Photography",
    seoDescription:
      "Street corners, fields, markets and working neighbourhoods photographed across India.",
  },
  {
    name: "Documentary Essays",
    slug: "documentary-essays",
    description:
      "Photographic essays built over months, with writing from the field.",
    editorialDescription:
      "An essay is an argument made slowly. These projects combine photographs with field notes, interviews and the kind of detail that only repeated visits can reveal.",
    seoTitle: "Documentary Essays — Nitin Sonawane Photography",
    seoDescription:
      "Photographic essays and field writing on migration, labour, monsoon and memory.",
  },
  {
    name: "Press & Newspaper Archives",
    slug: "press-archives",
    description:
      "Contact sheets, front pages and the working record of a newspaper life.",
    editorialDescription:
      "The archive is not only a set of pictures; it is a record of deadlines, editors, presses and the discipline of showing up. These pages revisit the newspaper years.",
    seoTitle: "Press & Newspaper Archives — Nitin Sonawane Photography",
    seoDescription:
      "Front pages, contact sheets and archive material from a thirty-five year newspaper career.",
  },
  {
    name: "Exhibitions",
    slug: "exhibitions",
    description:
      "Photographs re-composed for the wall, and the rooms that hold them.",
    editorialDescription:
      "Printing changes a photograph. These exhibitions bring reportage into a slower space, where scale, sequence and silence do part of the storytelling.",
    seoTitle: "Exhibitions — Nitin Sonawane Photography",
    seoDescription:
      "Solo and group exhibition work, gallery installations and print editions.",
  },
  {
    name: "Street & Documentary",
    slug: "street-documentary",
    description:
      "Unposed moments from the street, observed with curiosity and restraint.",
    editorialDescription:
      "The street rewards attention. A gesture, a reflection, a conversation half-heard — small evidence of a city thinking out loud.",
    seoTitle: "Street & Documentary — Nitin Sonawane Photography",
    seoDescription:
      "Candid street photography and observational documentary frames from Indian cities.",
  },
];

export type SeedMedium =
  | "Newspaper"
  | "Exhibition"
  | "Magazine"
  | "Online"
  | "Social Media"
  | "Archive";

export interface SeedPhoto {
  title: string;
  category: string;
  location: string;
  year: number;
  caption: string;
  story: string;
  publication: string;
  publishedMedium: SeedMedium;
  tags: string[];
  featured?: boolean;
  camera: {
    make: string;
    model: string;
    lens: string;
    iso: string;
    shutter: string;
    aperture: string;
    focalLength: string;
  };
  print?: { available: boolean; editionSize?: number; price?: number; currency?: string };
}

const nikon = {
  make: "Nikon",
  model: "FM2",
  lens: "Nikkor 35mm f/2",
  iso: "ISO 400",
  shutter: "1/250s",
  aperture: "f/5.6",
  focalLength: "35mm",
};
const canon = {
  make: "Canon",
  model: "EOS 5D Mark IV",
  lens: "EF 24–70mm f/2.8L II",
  iso: "ISO 800",
  shutter: "1/125s",
  aperture: "f/2.8",
  focalLength: "50mm",
};
const leica = {
  make: "Leica",
  model: "M6",
  lens: "Summicron 50mm f/2",
  iso: "ISO 400",
  shutter: "1/500s",
  aperture: "f/4",
  focalLength: "50mm",
};
const sony = {
  make: "Sony",
  model: "Alpha 7R IV",
  lens: "FE 35mm f/1.4 GM",
  iso: "ISO 640",
  shutter: "1/160s",
  aperture: "f/1.8",
  focalLength: "35mm",
};

export const SEED_PHOTOS: SeedPhoto[] = [
  {
    title: "The Last Light of Day",
    category: "social-causes",
    location: "Osmanabad, Maharashtra",
    year: 2019,
    caption:
      "A widow waits for the evening bus that no longer stops at her village.",
    story:
      "<p>She has lived in the same house for fifty-one years. The road outside was tarred in the eighties, widened in the nineties, and the bus that once connected the village to the taluka town was discontinued two winters ago.</p><p>This portrait was made over three visits. What stayed with me was not the absence of people, but the way light moved through the doorway — the same light, she said, that her husband used to read the newspaper by.</p>",
    publication: "Group exhibition, Pune",
    publishedMedium: "Exhibition",
    tags: ["rural", "widows", "portrait", "Maharashtra"],
    featured: true,
    camera: leica,
    print: { available: true, editionSize: 15, price: 18000, currency: "INR" },
  },
  {
    title: "What the Water Leaves Behind",
    category: "social-causes",
    location: "Beed, Maharashtra",
    year: 2016,
    caption:
      "Cracked earth at the edge of a village tank, photographed after the third consecutive dry monsoon.",
    story:
      "<p>Drought is usually photographed as a landscape. I wanted to photograph it as a household budget: the tank, the queue, the jerrycan, the school bag left by the door.</p><p>This frame was made at first light, when the tank bed looks almost like a map. By noon the heat had erased the texture entirely.</p>",
    publication: "National daily, photo feature",
    publishedMedium: "Newspaper",
    tags: ["drought", "water", "climate", "Marathwada"],
    camera: canon,
  },
  {
    title: "A Debt Written in Monsoon",
    category: "social-causes",
    location: "Yavatmal, Maharashtra",
    year: 2018,
    caption:
      "A farmer walks the boundary of a field pledged against the next harvest.",
    story:
      "<p>The ledger of a small farm is written in weather. A late monsoon, a pest outbreak, a hospital bill — any one of them can turn a season into a decade of repayment.</p><p>He asked me not to photograph his face, then changed his mind at the gate. 'Show the field,' he said. 'The field is the story.'</p>",
    publication: "Independent magazine",
    publishedMedium: "Magazine",
    tags: ["farmers", "debt", "agriculture", "Vidarbha"],
    camera: nikon,
  },
  {
    title: "The Long Walk to School",
    category: "social-causes",
    location: "Palghar, Maharashtra",
    year: 2014,
    caption:
      "Children cross a seasonal stream on their way to the nearest upper primary school.",
    story:
      "<p>The school is four kilometres away. In June the stream is waist-deep; by February it is a line of stones. The children know exactly which stone to step on, and they walk in the same order every day.</p><p>I returned in the monsoon to make this frame. The girl in front is carrying her shoes so they stay dry for assembly.</p>",
    publication: "Online photo essay",
    publishedMedium: "Online",
    tags: ["education", "children", "monsoon", "access"],
    camera: canon,
  },
  {
    title: "Hands That Sort the City",
    category: "social-causes",
    location: "Pune, Maharashtra",
    year: 2021,
    caption:
      "A waste picker sorts recyclable material at a collection point before dawn.",
    story:
      "<p>The city wakes up to clean streets because someone else woke up earlier. This series follows the informal waste economy — the routes, the rates, the injuries, the negotiations with municipal contractors.</p><p>Her hands were the most precise instrument in the yard. She could tell the grade of plastic by sound before it reached the sorting table.</p>",
    publication: "Documentary grant project",
    publishedMedium: "Online",
    tags: ["labour", "waste", "urban", "informal economy"],
    featured: true,
    camera: sony,
  },
  {
    title: "Before the First Bus",
    category: "rural-urban-life",
    location: "Pimpri, Maharashtra",
    year: 2020,
    caption:
      "Flower sellers arrange their stock at a roadside market before the first bus arrives.",
    story:
      "<p>The market exists for about ninety minutes. By the time the office crowd appears, the marigolds have already been tied into garlands and loaded onto handcarts.</p><p>This frame was made at 4:50 a.m., in the blue hour before the streetlights switched off.</p>",
    publication: "Weekend magazine",
    publishedMedium: "Magazine",
    tags: ["market", "dawn", "flowers", "urban"],
    featured: true,
    camera: sony,
  },
  {
    title: "The Village That Rebuilt Itself",
    category: "rural-urban-life",
    location: "Raigad, Maharashtra",
    year: 2018,
    caption:
      "New houses stand beside the plinth of an older home in a resettled village.",
    story:
      "<p>After the landslide, the village was relocated to higher ground. The new houses have concrete columns and painted doors; the old site still has the temple steps and a mango tree.</p><p>People described the move not as a beginning but as a division of memory — one life downhill, another uphill.</p>",
    publication: "National daily",
    publishedMedium: "Newspaper",
    tags: ["displacement", "housing", "resettlement"],
    camera: canon,
  },
  {
    title: "Sugarcane Season",
    category: "rural-urban-life",
    location: "Kolhapur, Maharashtra",
    year: 2015,
    caption:
      "Workers load cut sugarcane onto a tractor at the edge of a field.",
    story:
      "<p>The harvest runs from November to March. Entire families move with the cutting crews, living in temporary shelters beside the fields.</p><p>The work is measured in tonnes and paid by the day. This frame catches the one pause in the cycle — a shared bottle of water before the next load.</p>",
    publication: "Regional daily",
    publishedMedium: "Newspaper",
    tags: ["sugarcane", "labour", "harvest", "Kolhapur"],
    camera: nikon,
  },
  {
    title: "Windows on a Working City",
    category: "rural-urban-life",
    location: "Mumbai, Maharashtra",
    year: 2019,
    caption:
      "A grid of lit windows in a chawl, photographed just after dusk.",
    story:
      "<p>Every window is a different shift. Some lights go on at five in the morning, others at eleven at night. The building has been scheduled for redevelopment for as long as anyone can remember.</p><p>I made this photograph from the roof of the building opposite, waiting for the moment when the interiors and the sky held the same amount of light.</p>",
    publication: "Online feature",
    publishedMedium: "Online",
    tags: ["housing", "Mumbai", "chawl", "night"],
    camera: sony,
  },
  {
    title: "The Well at the Edge of the Field",
    category: "rural-urban-life",
    location: "Satara, Maharashtra",
    year: 2012,
    caption:
      "A farmer draws water from a well that has served three generations of the family.",
    story:
      "<p>The well is older than the field boundary. Its water level is the village's most reliable weather report.</p><p>When I visited again in 2019, the pump had replaced the pulley but the stone rim was still there, worn smooth by ropes.</p>",
    publication: "Archive",
    publishedMedium: "Archive",
    tags: ["water", "well", "farming", "Satara"],
    camera: nikon,
  },
  {
    title: "A Season of Migrations",
    category: "documentary-essays",
    location: "Nashik, Maharashtra",
    year: 2017,
    caption:
      "A family waits with its luggage at a bus depot during the annual migration to the sugar belt.",
    story:
      "<p>Every year, thousands of workers leave their villages for the cutting season. The bus depot becomes a temporary living room: bedding rolled, utensils tied, children asleep on suitcases.</p><p>This essay follows three families across one season, from the depot to the fields and back again.</p>",
    publication: "Long-form photo essay",
    publishedMedium: "Online",
    tags: ["migration", "labour", "family", "Nashik"],
    featured: true,
    camera: canon,
    print: { available: true, editionSize: 12, price: 22000, currency: "INR" },
  },
  {
    title: "Threads of Kolhapur",
    category: "documentary-essays",
    location: "Kolhapur, Maharashtra",
    year: 2013,
    caption:
      "A weaver checks the tension on a handloom in a family workshop.",
    story:
      "<p>The workshop has four looms and one fan. The designs are kept in a notebook that has been handed down and amended for forty years.</p><p>This essay looks at the economics of craft: the time in a saris, the price at the wholesale market, and the children who are not sure they want to inherit the loom.</p>",
    publication: "Craft magazine",
    publishedMedium: "Magazine",
    tags: ["craft", "handloom", "weavers", "Kolhapur"],
    camera: leica,
  },
  {
    title: "The Night Shift",
    category: "documentary-essays",
    location: "Pune, Maharashtra",
    year: 2011,
    caption:
      "Workers take a tea break outside a manufacturing unit at three in the morning.",
    story:
      "<p>The night shift has its own geography: the tea stall, the compound wall, the one bench under the sodium light. The city is asleep but this small economy is fully awake.</p><p>Made over six nights, the series follows the rhythm of breaks, buses and the slow return of daylight.</p>",
    publication: "Documentary series",
    publishedMedium: "Online",
    tags: ["night", "industry", "labour", "Pune"],
    camera: sony,
  },
  {
    title: "Monsoon Grammar",
    category: "documentary-essays",
    location: "Konkan, Maharashtra",
    year: 2022,
    caption:
      "Rain falls through the open roof of a village veranda, photographed at dusk.",
    story:
      "<p>The monsoon has a grammar: the first smell of wet earth, the sound on a tin roof, the small negotiations with leaking walls. This body of work studies the season as a daily practice rather than an event.</p><p>The frame was made with a slow shutter, letting the rain become a texture rather than a line.</p>",
    publication: "Gallery selection",
    publishedMedium: "Exhibition",
    tags: ["monsoon", "Konkan", "rain", "texture"],
    featured: true,
    camera: leica,
  },
  {
    title: "An Ordinary Sunday",
    category: "documentary-essays",
    location: "Pune, Maharashtra",
    year: 2020,
    caption:
      "A family shares a meal on a rooftop during the quiet hours of a Sunday afternoon.",
    story:
      "<p>The pandemic made the ordinary visible. This essay was made in a single neighbourhood during the months when the street was the whole world.</p><p>Rooftops became courtyards, balconies became classrooms, and the Sunday meal became the week's main event.</p>",
    publication: "Photo essay",
    publishedMedium: "Online",
    tags: ["pandemic", "family", "rooftop", "everyday"],
    camera: sony,
  },
  {
    title: "Front Page, 1994",
    category: "press-archives",
    location: "Mumbai, Maharashtra",
    year: 1994,
    caption:
      "A preserved front page from the newspaper archive, photographed on a light table.",
    story:
      "<p>Newspaper photographs live twice: once in the world and once on the page. This archive series revisits the printed frame — the crop marks, the caption, the fold that runs through a face.</p><p>The page is a record of what the day felt like, not only what happened.</p>",
    publication: "Newspaper archive",
    publishedMedium: "Archive",
    tags: ["archive", "newspaper", "front page", "1990s"],
    camera: canon,
  },
  {
    title: "The Press Room at 2 A.M.",
    category: "press-archives",
    location: "Mumbai, Maharashtra",
    year: 1998,
    caption:
      "Printers check a freshly inked page during the night run.",
    story:
      "<p>The press room is loud in a way photographs cannot reproduce. Ink, paper dust and the smell of hot metal — the page is assembled, corrected and printed while the city sleeps.</p><p>These frames were made during a night shift, with permission to stay until the first bundle left the floor.</p>",
    publication: "Newspaper feature",
    publishedMedium: "Newspaper",
    tags: ["press", "printing", "night", "archive"],
    camera: nikon,
  },
  {
    title: "Contact Sheets from the Flood",
    category: "press-archives",
    location: "Kolhapur, Maharashtra",
    year: 2005,
    caption:
      "A contact sheet from a flood assignment, with selected frames marked in grease pencil.",
    story:
      "<p>Before the edit there is the contact sheet: thirty-six attempts, two usable frames, one that the desk will choose. The grease pencil marks are a record of the first edit — a conversation between the photographer and the editor.</p><p>This sheet survived two moves and a leaking cupboard. The negative is still in the archive.</p>",
    publication: "Newspaper archive",
    publishedMedium: "Archive",
    tags: ["contact sheet", "flood", "analogue", "archive"],
    camera: nikon,
  },
  {
    title: "Ink on the Fingertips",
    category: "press-archives",
    location: "Pune, Maharashtra",
    year: 2001,
    caption:
      "A proofreader marks corrections on a page before the final print run.",
    story:
      "<p>The proofreader reads the page backwards and forwards at the same time — the story for sense, the layout for space. The desk is lit by a single anglepoise lamp.</p><p>It is a quiet craft, and like many quiet crafts, it has largely disappeared.</p>",
    publication: "Newspaper feature",
    publishedMedium: "Newspaper",
    tags: ["proofreading", "ink", "newspaper", "craft"],
    camera: canon,
  },
  {
    title: "The Assignment Notebook",
    category: "press-archives",
    location: "Pune, Maharashtra",
    year: 1996,
    caption:
      "A reporter's assignment notebook open beside a camera and a roll of film.",
    story:
      "<p>The notebook is the least glamorous object in photojournalism and the most reliable. Names, addresses, times, the colour of a door — details that make a return visit possible.</p><p>This page records a story that was never published. The photographs are still in the archive, waiting for a reason.</p>",
    publication: "Personal archive",
    publishedMedium: "Archive",
    tags: ["notebook", "archive", "process", "writing"],
    featured: true,
    camera: leica,
  },
  {
    title: "Light, Recorded",
    category: "exhibitions",
    location: "Pune, Maharashtra",
    year: 2023,
    caption:
      "A visitor stands before a framed print in a group exhibition of documentary work.",
    story:
      "<p>The exhibition brought together twelve photographers working on long-term social stories. The prints were deliberately large — close enough to the body that the viewer had to step back to see the whole frame.</p><p>This photograph was made during the quiet hour before the opening, when the gallery belonged to the installers and the light.</p>",
    publication: "Group exhibition, Pune",
    publishedMedium: "Exhibition",
    tags: ["exhibition", "gallery", "prints", "curation"],
    featured: true,
    camera: sony,
  },
  {
    title: "Thirty-Five Winters",
    category: "exhibitions",
    location: "Mumbai, Maharashtra",
    year: 2024,
    caption:
      "A retrospective wall of prints arranged in chronological order.",
    story:
      "<p>A retrospective is an argument about time. The earliest frame on the wall was made on film; the latest on a mirrorless body. The concerns are recognisably the same.</p><p>The sequence moves from the newspaper years to the long-form essays, ending with the exhibitions and the writing.</p>",
    publication: "Retrospective exhibition",
    publishedMedium: "Exhibition",
    tags: ["retrospective", "exhibition", "archive", "35 years"],
    camera: sony,
  },
  {
    title: "The Wall of Faces",
    category: "exhibitions",
    location: "Pune, Maharashtra",
    year: 2019,
    caption:
      "A grid of portrait prints installed floor-to-ceiling in a community hall.",
    story:
      "<p>The portraits were made over five years in the same neighbourhood. Installed together, they turned a community hall into a room full of neighbours looking back at themselves.</p><p>The exhibition travelled to two smaller towns after Pune, with the prints re-hung by local volunteers.</p>",
    publication: "Solo exhibition",
    publishedMedium: "Exhibition",
    tags: ["portraits", "installation", "community"],
    camera: leica,
  },
  {
    title: "Field Notes, Framed",
    category: "exhibitions",
    location: "Pune, Maharashtra",
    year: 2022,
    caption:
      "Notebook pages and contact prints displayed beside photographs in an exhibition.",
    story:
      "<p>The exhibition included the working material: notebooks, contact sheets, marked-up proofs. The aim was to show the photograph as the visible part of a longer process.</p><p>Visitors spent more time with the notebooks than with the prints. That became the most useful lesson of the show.</p>",
    publication: "Group exhibition",
    publishedMedium: "Exhibition",
    tags: ["process", "notebooks", "exhibition", "archive"],
    camera: canon,
  },
  {
    title: "A Room for the Quiet Stories",
    category: "exhibitions",
    location: "Pune, Maharashtra",
    year: 2020,
    caption:
      "An empty gallery with a single print and two chairs, before opening hours.",
    story:
      "<p>Some stories need a smaller room. This installation placed one photograph at a time, with two chairs and a reading table, so that visitors could sit with a single frame.</p><p>The room was open for three weeks. The most common response in the visitor book was a single word: stillness.</p>",
    publication: "Solo exhibition",
    publishedMedium: "Exhibition",
    tags: ["installation", "quiet", "gallery", "prints"],
    camera: sony,
  },
  {
    title: "Crossing at Dusk",
    category: "street-documentary",
    location: "Mumbai, Maharashtra",
    year: 2018,
    caption:
      "Commuters cross a road as the evening light catches the dust.",
    story:
      "<p>The crossing is a temporary democracy: pedestrians, taxis, buses and a stray dog negotiating the same twenty metres. The light lasts for perhaps four minutes.</p><p>I stood at the same corner for three evenings waiting for the traffic, the dust and the shadows to align.</p>",
    publication: "Street series",
    publishedMedium: "Online",
    tags: ["street", "Mumbai", "dusk", "commute"],
    featured: true,
    camera: leica,
  },
  {
    title: "The Rickshaw Puller's Prayer",
    category: "street-documentary",
    location: "Pune, Maharashtra",
    year: 2016,
    caption:
      "A cycle-rickshaw puller pauses at a shrine before beginning his morning rounds.",
    story:
      "<p>The shrine is set into the base of a peepal tree. He stops every morning for less than a minute, then continues to the stand.</p><p>Street photography is often described as timing. More often it is permission — the small nod that says the photograph is welcome.</p>",
    publication: "Street series",
    publishedMedium: "Online",
    tags: ["street", "rickshaw", "faith", "morning"],
    camera: nikon,
  },
  {
    title: "Sunday Bazaar",
    category: "street-documentary",
    location: "Pune, Maharashtra",
    year: 2019,
    caption:
      "A crowded Sunday market, photographed from a first-floor balcony.",
    story:
      "<p>The bazaar appears every Sunday on the same stretch of road. By Monday morning it is gone without a trace — the stalls fold, the tarpaulins roll, the traffic returns.</p><p>From above, the crowd becomes a pattern. From the ground, it is a hundred separate conversations.</p>",
    publication: "Street series",
    publishedMedium: "Online",
    tags: ["bazaar", "market", "crowd", "Pune"],
    featured: true,
    camera: sony,
  },
  {
    title: "A Brief Conversation",
    category: "street-documentary",
    location: "Mumbai, Maharashtra",
    year: 2021,
    caption:
      "Two men talk at a tea stall, their reflections doubled in the glass.",
    story:
      "<p>The tea stall has one bench, two regulars and a mirror that makes the space look twice its size. The conversation lasted longer than the tea.</p><p>The frame is about reflection in both senses: the glass, and the way a camera can hold a moment without interrupting it.</p>",
    publication: "Street series",
    publishedMedium: "Social Media",
    tags: ["street", "tea stall", "reflection", "Mumbai"],
    camera: leica,
  },
  {
    title: "Two Monsoons",
    category: "street-documentary",
    location: "Pune, Maharashtra",
    year: 2023,
    caption:
      "A child jumps over a flooded footpath while an adult waits under an umbrella.",
    story:
      "<p>The same footpath floods every year. Children treat it as a game; adults treat it as an inconvenience; the municipality treats it as a drainage problem.</p><p>This frame was made with a fast shutter, from under a shop awning, during a break in the rain.</p>",
    publication: "Street series",
    publishedMedium: "Online",
    tags: ["monsoon", "street", "children", "rain"],
    camera: canon,
  },
];

export const SEED_VIDEOS = [
  {
    title: "Field Dispatch: The Waterline",
    slug: "field-dispatch-the-waterline",
    category: "Field Dispatch",
    provider: "vimeo",
    url: "https://vimeo.com/76979871",
    description:
      "A short field dispatch from the drought belt, recorded over three visits to the same village tank.",
    duration: "06:42",
    posterIndex: 1,
  },
  {
    title: "In Conversation: Thirty-Five Years",
    slug: "in-conversation-thirty-five-years",
    category: "Interview",
    provider: "youtube",
    url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    description:
      "A long-form conversation about newspaper photography, social advocacy and the ethics of staying with a story.",
    duration: "28:15",
    posterIndex: 21,
  },
  {
    title: "Contact Sheet: Monsoon",
    slug: "contact-sheet-monsoon",
    category: "Visual Essay",
    provider: "vimeo",
    url: "https://vimeo.com/148751763",
    description:
      "A sequence of photographs and field audio assembled as a short visual essay on the monsoon.",
    duration: "04:10",
    posterIndex: 13,
  },
  {
    title: "Exhibition Walkthrough: Light, Recorded",
    slug: "exhibition-walkthrough-light-recorded",
    category: "Exhibition",
    provider: "youtube",
    url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    description:
      "A quiet walkthrough of the group exhibition, with notes on sequencing and print scale.",
    duration: "09:38",
    posterIndex: 20,
  },
  {
    title: "The Making of a Front Page",
    slug: "the-making-of-a-front-page",
    category: "Documentary Short",
    provider: "vimeo",
    url: "https://vimeo.com/76979871",
    description:
      "From assignment to press room: how a newspaper photograph reaches the page.",
    duration: "12:04",
    posterIndex: 16,
  },
  {
    title: "Portrait of a Village at Dawn",
    slug: "portrait-of-a-village-at-dawn",
    category: "Documentary Short",
    provider: "youtube",
    url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    description:
      "One hour in a village before the first bus, recorded as a slow observational short.",
    duration: "07:21",
    posterIndex: 5,
  },
];

export const SEED_BTS = [
  {
    title: "Three Visits Before a Portrait",
    slug: "three-visits-before-a-portrait",
    excerpt:
      "Why the first frame is rarely the photograph, and what changes on the third visit.",
    coverIndex: 0,
    galleryIndexes: [0, 3, 9],
    publishedAt: "2024-11-18",
    tags: ["process", "portrait", "field notes"],
    content:
      "<p>The first visit is always about permission. The second is about forgetting the camera. By the third, the room has accepted you, and the photograph becomes possible.</p><h2>Working slowly</h2><p>I carry one body and one lens for a portrait sitting. The limitation is useful: it removes the temptation to keep changing the terms of the encounter.</p><blockquote>“Show the field,” he said. “The field is the story.”</blockquote><p>These notes are from a portrait made in Osmanabad over three visits in the winter of 2019.</p>",
  },
  {
    title: "The Contact Sheet as a First Edit",
    slug: "the-contact-sheet-as-a-first-edit",
    excerpt:
      "Thirty-six frames, two usable pictures, and the grease-pencil conversation with an editor.",
    coverIndex: 16,
    galleryIndexes: [16, 17, 19],
    publishedAt: "2024-09-02",
    tags: ["archive", "analogue", "editing"],
    content:
      "<p>Before the digital edit there was the contact sheet. You looked at the whole roll, not just the frame you remembered. The grease pencil marked possibilities; the editor's pen marked the page.</p><h2>What survives</h2><p>The published frame is only one part of the archive. The rejected frames tell you how the photographer was thinking.</p><p>This sheet survived a flooded cupboard in 2005. The negative is still in the archive.</p>",
  },
  {
    title: "Hanging a Show in Two Days",
    slug: "hanging-a-show-in-two-days",
    excerpt:
      "Notes from an exhibition install: sequence, sightlines, and the argument about print size.",
    coverIndex: 20,
    galleryIndexes: [20, 21, 22],
    publishedAt: "2024-06-14",
    tags: ["exhibition", "curation", "prints"],
    content:
      "<p>An exhibition is edited twice: once on the table, once on the wall. Prints that work in a portfolio can fail at two metres.</p><h2>Sequence before scale</h2><p>We spent the first day moving prints on the floor. The second day was about height, light and the space between frames.</p><p>The quietest room in the show ended up being the one with the fewest photographs.</p>",
  },
  {
    title: "Field Notes: A Night on the Press Floor",
    slug: "field-notes-a-night-on-the-press-floor",
    excerpt:
      "Ink, paper dust and the last hour before the first bundle leaves the floor.",
    coverIndex: 17,
    galleryIndexes: [17, 18, 19],
    publishedAt: "2023-12-08",
    tags: ["press", "night", "archive"],
    content:
      "<p>The press room is loud in a way photographs cannot reproduce. I stayed until the first bundle was loaded, which was also when the light became interesting.</p><h2>Working with permission</h2><p>A press floor is a workplace, not a set. The photographs were made with the foreman's permission and a strict rule: no flash near the running press.</p><p>The ink on the fingertips was still there the next morning.</p>",
  },
  {
    title: "On Returning to the Same Street",
    slug: "on-returning-to-the-same-street",
    excerpt:
      "A long-term street project is less about chance and more about repetition.",
    coverIndex: 26,
    galleryIndexes: [26, 28, 29],
    publishedAt: "2023-08-21",
    tags: ["street", "process", "Mumbai"],
    content:
      "<p>Street photography looks like chance. In practice, it is repetition: the same corner, the same light, the same hour, until the familiar becomes legible.</p><h2>The second year</h2><p>In the second year on this crossing I stopped photographing the dramatic moments. The photographs that survived were the ordinary ones.</p><p>This journal collects frames and notes from three years of returning to the same twenty metres of road.</p>",
  },
];

export const SEED_BIO = {
  headline: "Thirty-five years of looking closely.",
  intro:
    "Dr. Nitin Sonawane is a photojournalist, writer and documentary photographer whose work has spent more than three decades bringing light to social causes across India.",
  narrative:
    "<p>For over thirty-five years, Dr. Nitin Sonawane has worked at the intersection of photography and public interest. His assignments for newspapers, magazines and digital publications have taken him from the press rooms of Mumbai to drought-affected villages in Marathwada, from urban labour sites to the quiet interiors of rural homes.</p><p>His approach is patient and cumulative. Rather than chasing the single decisive frame, he returns to the same people and places over months and years, building essays that hold their context. Writing is part of the practice: field notes, captions and longer reportage accompany the photographs.</p><p>His work has been shown in solo and group exhibitions and is held in private and institutional collections. Alongside his photographic practice, he teaches and speaks about documentary ethics, visual storytelling and the responsibilities of the camera in public life.</p>",
  quote:
    "A photograph is not the end of a conversation. It is the beginning of one.",
  approach:
    "<p>I work slowly, in series, and in conversation with the people I photograph. The camera is a reason to stay, to listen and to return. The archive is the long memory of that work.</p>",
  socialCauses: [
    {
      title: "Livelihood & rural debt",
      description:
        "Long-term reportage on small farmers, agricultural labour and the economics of the monsoon.",
    },
    {
      title: "Water & environmental change",
      description:
        "Drought, displacement and the everyday infrastructure of survival in rural Maharashtra.",
    },
    {
      title: "Education & childhood",
      description:
        "Access, distance and the small daily negotiations that shape a child's school years.",
    },
    {
      title: "Labour & migration",
      description:
        "Seasonal work, informal economies and the people who keep cities functioning.",
    },
    {
      title: "Public health & dignity",
      description:
        "Stories of care, stigma and the right to be seen with dignity.",
    },
  ],
  timeline: [
    {
      period: "1980s–1990s",
      title: "A newspaper apprenticeship",
      description:
        "Learns the discipline of the newsroom and the street while working with regional newspapers.",
    },
    {
      period: "1990s–2000s",
      title: "The documentary turn",
      description:
        "Moves from daily assignments to long-form essays on rural debt, migration and public health.",
    },
    {
      period: "2000s–2010s",
      title: "Exhibitions and advocacy",
      description:
        "Photographs begin to travel into galleries and community spaces, often alongside social advocacy work.",
    },
    {
      period: "2010s–2020s",
      title: "Writing and digital media",
      description:
        "Field writing, captions and longer reportage become an integral part of the photographic practice.",
    },
    {
      period: "Today",
      title: "The archive",
      description:
        "A continuing project of organising, digitising and publishing three decades of documentary work.",
    },
  ],
  exhibitions: [
    {
      year: 2024,
      title: "Thirty-Five Winters (retrospective)",
      venue: "Travelling exhibition",
      location: "Mumbai / Pune",
    },
    {
      year: 2023,
      title: "Light, Recorded",
      venue: "Group exhibition",
      location: "Pune",
    },
    {
      year: 2019,
      title: "The Wall of Faces",
      venue: "Community hall installation",
      location: "Pune",
    },
    {
      year: 2016,
      title: "Field Notes",
      venue: "Group exhibition",
      location: "Mumbai",
    },
  ],
  press: [
    {
      year: 2022,
      outlet: "National daily",
      title: "Photo essay on the monsoon and rural water systems",
    },
    {
      year: 2019,
      outlet: "Independent magazine",
      title: "Documentary portfolio on seasonal migration",
    },
    {
      year: 2015,
      outlet: "Regional daily",
      title: "Front-page series on agricultural debt",
    },
    {
      year: 2008,
      outlet: "Weekend supplement",
      title: "Photo feature on urban labour and the night shift",
    },
  ],
  awards: [],
  publishedWorks: [
    {
      year: 2024,
      title: "Field Notes: Photographs and Writing",
      publisher: "Self-published archive edition",
    },
    {
      year: 2021,
      title: "The Waterline (photo essay)",
      publisher: "Independent digital publication",
    },
    {
      year: 2017,
      title: "A Season of Migrations (photo essay)",
      publisher: "Long-form collective",
    },
  ],
};

export const SEED_AUTO_REPLIES = [
  {
    name: "General inquiry acknowledgement",
    inquiryType: "all",
    subject: "Thank you for writing to Nitin Sonawane Photography",
    bodyHtml:
      "<p>Dear {{clientName}},</p><p>Thank you for your message about {{inquiryType}}. It has reached the studio and will be read personally.</p><p>I usually reply within two working days. If your enquiry is time-sensitive, please reply to this email with the date and I will do my best to respond sooner.</p><p>With warm regards,<br/>{{studioName}}</p><p style=\"color:#78716C;font-size:13px\">Received on {{date}}.</p>",
    active: true,
  },
  {
    name: "Print purchase acknowledgement",
    inquiryType: "Fine Art Print Purchase",
    subject: "Your print enquiry — Nitin Sonawane Photography",
    bodyHtml:
      "<p>Dear {{clientName}},</p><p>Thank you for your interest in a fine art print. I have received your enquiry and will send available editions, sizes and shipping details within two working days.</p><p>If you can share the photograph title and your preferred size, that will help me respond more precisely.</p><p>Warm regards,<br/>{{studioName}}</p><p style=\"color:#78716C;font-size:13px\">Received on {{date}}.</p>",
    active: true,
  },
];

export const SEED_SETTINGS = {
  key: "site",
  studioName: "Nitin Sonawane Photography",
  tagline:
    "Photojournalism, documentary essays and the archive of Dr. Nitin Sonawane.",
  contactEmail: "hello@nitinsonawanephotography.com",
  phone: "+91 90000 00000",
  whatsapp: "919000000000",
  whatsappEnabled: true,
  city: "Pune, Maharashtra, India",
  imageProtection: true,
  socials: {
    instagram: "https://www.instagram.com/",
    linkedin: "https://www.linkedin.com/",
  },
  smtp: {
    host: "",
    port: 587,
    secure: false,
    user: "",
    encryptedPass: "",
    fromEmail: "",
    fromName: "Nitin Sonawane Photography",
  },
  seoTitle: "Nitin Sonawane Photography — Photojournalism & Documentary Archive",
  seoDescription:
    "Thirty-five years of photojournalism: social causes, rural and urban life, documentary essays, exhibitions and the newspaper archive of Dr. Nitin Sonawane.",
};

export const SEED_INQUIRIES = [
  {
    name: "Ananya Deshpande",
    organization: "Kala Contemporary",
    email: "ananya@example.com",
    phone: "+91 98200 00001",
    type: "Exhibition Curation",
    timeline: "November 2026",
    message:
      "We are planning a winter exhibition on documentary practice and would like to discuss a small retrospective of your rural work, including new prints.",
    status: "new",
    daysAgo: 1,
  },
  {
    name: "Rohan Mehta",
    organization: "The Daily Review",
    email: "rohan@example.com",
    phone: "+91 98200 00002",
    type: "Editorial / Press Assignment",
    timeline: "Two weeks",
    message:
      "We are planning a photo essay on urban water access. Could you share your availability and day rate for a three-week assignment?",
    status: "in_discussion",
    daysAgo: 3,
  },
  {
    name: "Meera Iyer",
    organization: "Private collector",
    email: "meera@example.com",
    phone: "+91 98200 00003",
    type: "Fine Art Print Purchase",
    timeline: "This month",
    message:
      "I would like to enquire about an edition of 'The Last Light of Day', ideally 24 × 30 inches, framed. Could you confirm availability and shipping to Bengaluru?",
    status: "confirmed",
    daysAgo: 6,
  },
  {
    name: "Sameer Kulkarni",
    organization: "Design School, Pune",
    email: "sameer@example.com",
    phone: "+91 98200 00004",
    type: "Speaking / Lecture",
    timeline: "January 2027",
    message:
      "We would like to invite you for a lecture on documentary ethics for our final-year visual communication students, followed by a portfolio review.",
    status: "new",
    daysAgo: 8,
  },
  {
    name: "Laura Fernandes",
    organization: "Archive Films",
    email: "laura@example.com",
    phone: "+91 98200 00005",
    type: "Other",
    timeline: "Research visit",
    message:
      "I am researching rural labour archives for a documentary project and would like to ask about access to two photographs for reference.",
    status: "archived",
    daysAgo: 15,
  },
  {
    name: "Vikram Rao",
    organization: "Independent",
    email: "vikram@example.com",
    phone: "+91 98200 00006",
    type: "Other",
    timeline: "No rush",
    message:
      "I am a student working on a project about newspaper photography and would be grateful for any advice on approaching community archives.",
    status: "archived",
    daysAgo: 22,
  },
];
