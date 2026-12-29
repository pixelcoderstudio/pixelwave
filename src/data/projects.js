import { services } from './services'

// Use service slugs so that a name change flows through every linked case study.
const identity = 'visual-identity'
const digital = 'digital-experiences'
const motion = 'motion-animation'
const code = 'creative-development'
const direction = 'art-direction'

const work = [
  {
    slug: 'phase-shift',
    title: 'Phase Shift',
    client: 'Vektor Optics',
    year: 2026,
    industry: 'Technology',
    type: 'Product launch',
    services: [digital, direction, code],
    cover: 'vektor',
    gallery: ['phase', 'vektor-case'],
    featured: true,
    color: '#8e62ff',
    ink: '#141123',
    word: 'VEKTOR',
    description: 'An immersive launch for performance eyewear, seen at the speed of light.',
    challenge:
      'Vektor had built a visor that barely felt there. On a product page, that restraint looked like an absence. How could a single lens tell a story about speed without another list of specifications?',
    concept:
      'A passing train makes a landscape bend into lines. We borrowed that slit-scan effect to give the eye a fixed point in a moving world. A portrait stays still while the light around it accelerates.',
    design:
      'We pulled one violet from the edge of a mirrored lens. Pairing that color with ink-black fields and a forward-leaning wordmark gave the campaign its own sense of momentum. Small utility type sits as quietly as the engraving on the case.',
    execution:
      'We built the page in three beats: a portrait, an isolated lens and a quiet view of the materials. The same scroll distance reveals the visor at every screen size. A set of carefully cropped stills carries the whole story when motion is off.',
    outcome:
      'The final concept pairs a desktop launch sequence with a touch-first product page, a brushed case and an image library. The lens is always the still point, from the first frame to the cloth inside the box.',
  },
  {
    slug: 'soft-signal',
    title: 'Soft Signal',
    client: 'Onda Audio',
    year: 2026,
    industry: 'Music',
    type: 'Brand system',
    services: [identity, motion, direction],
    cover: 'onda',
    gallery: ['onda-case'],
    featured: true,
    color: '#ff752d',
    ink: '#11110f',
    word: 'onda',
    description: 'A warm, tactile identity that brings the physical side of sound to the surface.',
    challenge:
      'Most headphone launches in our reference pile felt like technical manuals. Onda was interested in the other end of the experience: the private space a person makes for themselves when they put a record on.',
    concept:
      'We started with a recording of a soft kick drum. Printed on paper, the waveform looked almost like a hand opening and closing. That simple contour became a repeatable graphic gesture and a way to choreograph the brand.',
    design:
      'A low, round wordmark echoes the headphones. Mandarin orange puts warmth into the product shots, while an ivory material palette keeps the quieter parts of the identity legible.',
    execution:
      'We printed early versions on uncoated board and adjusted the wave until the thinnest lines survived at shelf scale. In motion the same lines expand in short, syncopated loops, giving each release a distinct rhythm.',
    outcome:
      'The concept comes together in a box family, listening-room posters, identity guidelines and three short motion signatures. A single sound connects a physical package with a moving image.',
  },
  {
    slug: 'serein',
    title: 'Still Water',
    client: 'Serein Skin',
    year: 2026,
    industry: 'Beauty',
    type: 'Image system',
    services: [direction, identity, digital],
    cover: 'serein',
    gallery: ['serein-case'],
    featured: true,
    color: '#d0dc85',
    ink: '#292e19',
    word: 'serein',
    description: 'Quiet rituals, watery reflections and a daylight palette for a skincare line.',
    challenge:
      'Serein needed to help a customer tell three very similar formulas apart. More text on a small bottle would only make the choice harder. We looked for cues that could be read across a room.',
    concept:
      'Morning light moves across a bathroom wall in almost imperceptible steps. We imagined the routine as a series of those steps, from clear water through lime-green glass to a mirror-bright finish.',
    design:
      'Translucency does the work of color. Each formulation has a slightly different opacity and a silhouette of its own. The wordmark is fine but open, set low enough to avoid the strongest highlights.',
    execution:
      'First we tested the bottles against a single fixed light. Then we built a collection of ripples and reflections from a shallow tray of water. Product pages follow that sequence, with ingredient notes set clear of the photography.',
    outcome:
      'A family of vessels, still-life library and digital shelf make the whole routine visible at a glance. The resulting direction leaves room for new products without adding another color to the system.',
  },
  {
    slug: 'after-hours',
    title: 'After Hours',
    client: 'Form Relay',
    year: 2025,
    industry: 'Fashion',
    type: 'Motion campaign',
    services: [motion, direction],
    cover: 'rush',
    gallery: ['night'],
    featured: true,
    color: '#fe4926',
    ink: '#130f0c',
    word: 'RELAY',
    description: 'A campaign for technical clothing told through the last run of the day.',
    challenge:
      'How do you show the cut of a dark jacket in the dark? Form Relay needed a short film built around the experience of a city runner, with enough clarity for a seasonal lookbook.',
    concept:
      'The empty street was our second subject. We followed a path between pools of artificial light, collecting the moments when a bright window caught only the edge of a moving figure.',
    design:
      'Cold blue streets give way to saturated red. Long shutter trails exaggerate the air trapped in the fabric. A stretched, blunt title appears only in the pauses between strides.',
    execution:
      'We mapped the key frames to a four-count breath. Each cut holds just long enough to show a seam, a pocket or a cuff. For the digital lookbook we paired those frames with quiet location studies.',
    outcome:
      'The finished treatment includes a title sequence, a vertical loop for each garment and a night photography brief. Together they turn a practical collection into a portrait of one city after sunset.',
  },
  {
    slug: 'yuzu-club',
    title: 'Yuzu Club',
    client: 'Club Citrus',
    year: 2025,
    industry: 'Food & Beverage',
    type: 'Packaging & identity',
    services: [identity, direction, motion],
    cover: 'yuzu',
    gallery: ['yuzu-case'],
    featured: true,
    color: '#ffdb37',
    ink: '#161722',
    word: 'Yuzu Club',
    description: 'An unruly little citrus brand built for sunny shelves and long afternoons.',
    challenge:
      'The sparkling water shelf was full of careful pastels. Club Citrus wanted a drink that felt at home at a record fair, a beach kiosk and a crowded corner shop.',
    concept:
      'We took our cues from hand-painted resort signs and the slightly off-register ink on old fruit stickers. Every application should feel like a small souvenir from a very good afternoon.',
    design:
      'Chunky lettering sits high on the cans. Lemon and pink grapefruit lead the palette, with a pool blue pulled from the negative space between the two. A simple smiling fruit appears on the smaller surfaces.',
    execution:
      'We wrapped tests around cold, wet cans to see what disappeared under condensation. The most legible lockup became the base for caps, coasters and a small set of bouncing stickers.',
    outcome:
      'This proposed launch kit includes two flavors, merchandise and short social loops. The same two spot colors can travel from a one-color coaster to a full-width freezer display.',
  },
  {
    slug: 'forma-index',
    title: 'Forma Index',
    client: 'Forma Office',
    year: 2025,
    industry: 'Architecture',
    type: 'Digital archive',
    services: [code, digital, identity],
    cover: 'forma',
    gallery: ['room'],
    featured: true,
    color: '#d0cec6',
    ink: '#292821',
    word: 'Forma.',
    description: 'An architectural practice meets a digital index organized around light.',
    challenge:
      'Forma wanted its buildings to be found through materials and atmosphere as easily as through location or year. A conventional list of project names left most of the work hidden.',
    concept:
      'We borrowed the logic of an architect\u2019s flat file. Each drawing has a precise location, but laying two sheets together tells a different story. The interface moves between those two modes.',
    design:
      'Narrow columns of factual type open into rooms of full-bleed photography. A neutral palette takes its value from raw concrete and daylight. The only prominent rule is a horizontal line borrowed from a floor plan.',
    execution:
      'A responsive index keeps filters and the current project visible as the scale changes. On narrow screens a sequence of detail images preserves the same material relationships without tiny type or horizontal panning.',
    outcome:
      'Our archive prototype pairs a precise project finder with a deliberately slow visual tour. The project template can accommodate a one-room intervention or a campus with multiple buildings.',
  },
  {
    slug: 'stem-and-stone',
    title: 'Stem & Stone',
    client: 'Reed House',
    year: 2025,
    industry: 'Lifestyle',
    type: 'Visual language',
    services: [direction, identity],
    cover: 'stem',
    color: '#ccd9da',
    ink: '#253033',
    word: 'reed',
    description: 'A still-life vocabulary for a small collection of handmade domestic objects.',
    challenge:
      'Reed needed consistency across pieces made by different hands, without smoothing away the irregularities that made them interesting.',
    concept:
      'We used a single stem as a unit of scale. Each object enters a small arrangement made from a flower, a line of wood and a soft shadow.',
    design:
      'Powder blue and warm chalk are punctuated by a dark green wordmark. The compositions lean slightly off axis to follow the angle of the stem.',
    execution:
      'We drew a framing guide that works on a kitchen table. Close crops reveal glaze while the wider views show relative height.',
    outcome:
      'A still-life playbook, maker labels and a seasonal catalog bring independent pieces into one coherent collection.',
  },
  {
    slug: 'supercut',
    title: 'Supercut',
    client: 'Frame Assembly',
    year: 2025,
    industry: 'Entertainment',
    type: 'Festival campaign',
    services: [motion, identity, digital],
    cover: 'supercut',
    color: '#dc372b',
    ink: '#ffffff',
    word: 'SUPERCUT',
    description: 'A film festival identity that cuts between the street and the screen.',
    challenge:
      'The festival had five very different programs and one small patch of wall in each neighborhood. Individual films needed to speak without losing the festival name.',
    concept:
      'The instant between film cuts suggested a split image: a flash of one color still visible as the next scene begins.',
    design:
      'Tightly compressed credits anchor grainy red and blue portraits. A narrow strip above each image acts as the constant festival title.',
    execution:
      'We set up variable poster templates and a sequence of short stings using the same cut points. The daily program uses color to locate each screening.',
    outcome:
      'The proposed campaign spans street posters, opening titles and a pocket-sized mobile festival guide.',
  },
  {
    slug: 'fieldwork',
    title: 'Fieldwork',
    client: 'Open Field School',
    year: 2024,
    industry: 'Education',
    type: 'Learning system',
    services: [identity, digital],
    cover: 'fieldwork',
    color: '#2346d9',
    ink: '#fbf9f3',
    word: 'Fieldwork',
    description: 'Books and digital tools for learning outside the classroom.',
    challenge:
      'How might a student recognize the right book in a backpack and the right chapter on a crowded screen?',
    concept:
      'Folding a sheet of paper produced a vocabulary of arrows, corners and shapes that could also act as lesson markers.',
    design:
      'Cobalt blue, safety orange and a clear grotesk give the field guides the directness of public signage.',
    execution:
      'Each chapter shape works in one color for photocopying. On screen it expands to introduce a new topic and shows up again in the exercise index.',
    outcome:
      'A paired set of guides and a lesson library demonstrates how students could move between the two without losing their place.',
  },
  {
    slug: 'orbit',
    title: 'Orbit',
    client: 'Orbit Ledger',
    year: 2024,
    industry: 'Finance',
    type: 'Product interface',
    services: [digital, identity, code],
    cover: 'orbit',
    color: '#9fe5dd',
    ink: '#05252c',
    word: 'orbit',
    description: 'A visual system for seeing everyday spending from a little further away.',
    challenge:
      'A month of transactions is easy to list and hard to understand. Our brief was to show both the rhythm and the individual event.',
    concept:
      'We drew a month as an orbit. Recurring expenses form a stable path, while unusual events stand just outside it.',
    design:
      'Precise concentric strokes on matte teal echo the foil on a physical card. Tabular figures and plain labels keep amounts readable.',
    execution:
      'We prototyped a monthly overview and linked ledger using fictional records. Every graphical value has a corresponding line of accessible text.',
    outcome:
      'The concept includes a set of card finishes and a responsive spending journal, with no connection to real accounts.',
  },
  {
    slug: 'public-type',
    title: 'Public Type',
    client: 'Letter Assembly',
    year: 2024,
    industry: 'Art & Culture',
    type: 'Exhibition identity',
    services: [identity, direction],
    cover: 'public',
    color: '#eff029',
    ink: '#131311',
    word: 'Public Type',
    description: 'Oversized letters turn a museum facade into an invitation.',
    challenge:
      'An exhibition about typography needed to make sense from the opposite side of a busy road and in the palm of a visitor\u2019s hand.',
    concept:
      'The title itself became the exhibition\u2019s first specimen. We treated the gaps between banners as the spaces between words.',
    design:
      'Fluorescent yellow sits against the gray of the building. A heavy face gains room as the format shrinks.',
    execution:
      'We tested scale against photographs of the facade, then carried the same proportions into tickets, floor maps and a folding guide.',
    outcome:
      'The exhibition proposal connects street-level wayfinding to the first wall label without introducing a separate symbol.',
  },
  {
    slug: 'fold-store',
    title: 'Fold Store',
    client: 'Fold Editions',
    year: 2024,
    industry: 'E-commerce',
    type: 'Online store design',
    services: [code, digital],
    cover: 'fold',
    color: '#abc9da',
    ink: '#20323b',
    word: 'FOLD',
    description: 'A quietly functional shopping experience for compact furniture.',
    challenge:
      'Customers of small-space furniture need to understand scale before making a choice. A thumbnail grid made every object the same size.',
    concept:
      'We imagined a digital drafting table where two objects can sit side by side at their actual relative proportions.',
    design:
      'A cool blue studio background distinguishes pale timber. Measurement lines use a compact mono face that recalls a workshop ruler.',
    execution:
      'The prototype pairs a dimension-aware image grid with a text comparison view. Material swatches change the corresponding description as well as the preview.',
    outcome:
      'The storefront study covers browsing, finish selection and a local shortlist, without a transaction flow.',
  },
  {
    slug: 'elsewhere',
    title: 'Elsewhere',
    client: 'Roam Almanac',
    year: 2023,
    industry: 'Travel',
    type: 'Editorial platform',
    services: [digital, direction, code],
    cover: 'elsewhere',
    gallery: ['boat'],
    color: '#434938',
    ink: '#faf0dc',
    word: 'Elsewhere',
    description: 'A slow-reading digital atlas of walks, weather and places to pause.',
    challenge:
      'A collection of first-person travel stories had become a directory of places. The quiet observations inside each story were getting lost.',
    concept:
      'We followed the natural cadence of a day on foot: a long stretch of reading, an unexpected detail and a wide view.',
    design:
      'Olive, warm paper and a generous serif give the photographs room to change from atmospheric landscapes to close observations.',
    execution:
      'A short route index sits beside each story. Hand-placed pauses in the text turn into full-width image breaks on small screens.',
    outcome:
      'The digital atlas proposal includes three reusable story formats and a reading mode designed for short, interrupted visits.',
  },
  {
    slug: 'tide',
    title: 'Tide Practice',
    client: 'Tide Room',
    year: 2023,
    industry: 'Wellness',
    type: 'Motion identity',
    services: [motion, digital],
    cover: 'tide',
    gallery: ['stretch'],
    color: '#a1cce3',
    ink: '#142d40',
    word: 'tide',
    description: 'Motion cues for an everyday practice of stretching and breathing.',
    challenge:
      'A breath timer can make an easy exercise feel like a race. Tide needed a softer way to communicate duration.',
    concept:
      'We watched the surface of the ocean from water level. Its small shifts in height made a better reference than a ticking hand.',
    design:
      'Low curves rise against a pale horizon. Duration is always written in words so the animation is an optional companion.',
    execution:
      'Short sequences use longer exhalations, with a clear pause between sets. We drew a still version of each cue for reduced motion.',
    outcome:
      'The proposed system spans a moving signature, practice screens and a set of illustrated class prompts.',
  },
  {
    slug: 'hour-zero',
    title: 'Hour Zero',
    client: 'Meridian Works',
    year: 2023,
    industry: 'Luxury Products',
    type: 'Interactive story',
    services: [direction, code, digital],
    cover: 'hour',
    gallery: ['dial'],
    color: '#271f22',
    ink: '#ecd7be',
    word: 'MERIDIAN',
    description: 'An intimate web story about the surfaces of a mechanical watch.',
    challenge:
      'A technical drawing can explain a movement but says little about the experience of wearing it. We wanted to hold attention on the material itself.',
    concept:
      'We followed a thin reflection as it crossed the case, brushed bracelet and crystal. Light became the thread connecting the chapters.',
    design:
      'Smoked bronze and deep charcoal frame tight photography. Widely spaced capitals borrow their proportions from dial inscriptions.',
    execution:
      'Three short scenes pair a macro detail with a plain account of the finishing technique. A simple chapter control lets the reader set the pace.',
    outcome:
      'A material-led digital product study brings the craft into focus before introducing the technical reference sheet.',
  },
]

export const projects = work.map((project) => ({
  ...project,
  gallery: project.gallery || [],
  campaign: project.campaign ?? `campaign-${project.cover}`,
  serviceNames: project.services.map((key) => services.find((s) => s.slug === key).name),
}))
export const selected = projects.filter((project) => project.featured)
export const projectBySlug = (slug) => projects.find((project) => project.slug === slug)
export const demoWork = 'Fictional projects created for the PixelWave demo.'
