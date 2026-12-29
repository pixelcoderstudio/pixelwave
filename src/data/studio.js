export const about = {
  title: 'The studio',
  intro:
    'PixelWave is an independent group of designers, directors and developers. We make visual identities, digital experiences and moving images from a shared studio in Amsterdam and a handful of desks around the world.',
  philosophy: 'The most interesting work happens when a beautiful idea meets a useful constraint.',
  story:
    'PixelWave began with two people sharing a desk at a small print workshop. One drew letters. The other made the letters respond to sound. The tools have changed since that first collaboration, but we still sit a designer next to a developer before the first line is drawn.',
  thinking:
    'We work in small teams and make something tangible in the first week. A printed cover, five frames of motion or a rough interaction gives everyone a more useful question to answer than a blank page.',
  disciplines:
    'Our practice moves between strategy, image making, interface design, motion and code. Each discipline has a lead, but no one hands off an idea and walks away.',
  values: [
    [
      'Stay curious',
      'An hour each week belongs to a question nobody has asked us yet. Experiments often find a second life in a project months later.',
    ],
    [
      'Show the seams',
      'We invite collaborators into the working file. Early sketches and discarded directions make the final decisions easier to understand.',
    ],
    [
      'Care for the details',
      'A keyboard path deserves as much attention as an opening frame. We finish the parts you only notice when they go wrong.',
    ],
  ],
}

export const process = [
  {
    name: 'Explore',
    image: 'sketch',
    description: 'Understand the idea, audience, context, and creative opportunity.',
    detail:
      'We meet the people behind the brief, listen to the people it needs to reach and look closely at the category. Together we put the central question into a single sentence.',
    deliverables: ['Discovery workshop', 'Audience map', 'Creative brief'],
  },
  {
    name: 'Imagine',
    image: 'float',
    description: 'Develop concepts, references, and the creative direction.',
    detail:
      'We follow a few different leads. Found imagery sits next to drawings and code sketches. We present contrasting territories and choose one direction to develop together.',
    deliverables: ['Visual research', 'Concept routes', 'Direction deck'],
  },
  {
    name: 'Design',
    image: 'fieldwork',
    description: 'Build the visual language, layouts, and interactions.',
    detail:
      'We move from the expressive moment to the everyday one. Early studies become a system of type, color, imagery and behavior, tested on the smallest and largest applications.',
    deliverables: ['Style frames', 'Key layouts', 'Interaction prototype'],
  },
  {
    name: 'Create',
    image: 'onda-case',
    description: 'Produce the final visual assets and implement the frontend experience.',
    detail:
      'Art direction, production and development run in parallel. We work with final content and share working previews at agreed checkpoints, so decisions happen in context.',
    deliverables: ['Artwork masters', 'Motion exports', 'Responsive frontend'],
  },
  {
    name: 'Refine',
    image: 'vektor-case',
    description: 'Test, polish, optimize, and prepare the deliverables.',
    detail:
      'We proof the details at real size, check responsiveness and accessibility, and trim unnecessary weight. Handover includes time to explain the system to the people who will use it.',
    deliverables: ['Quality review', 'Source files', 'Handover guide'],
  },
]

export const team = [
  {
    slug: 'mara-ellis',
    name: 'Mara Ellis',
    role: 'Founder & Creative Director',
    image: 'team-1',
    base: 'Amsterdam',
    bio: 'Mara started PixelWave after a decade making identities for galleries and independent publishers. She moves between the first conversation with a founder and the last line of a launch film, keeping the original idea in view.',
    expertise: 'Creative strategy and the space between a brand and its audience.',
    skills: ['Brand positioning', 'Creative direction', 'Workshop design', 'Editorial strategy'],
    project: 'fieldwork',
  },
  {
    slug: 'noah-cole',
    name: 'Noah Cole',
    role: 'Art Director',
    image: 'team-2',
    base: 'London',
    bio: 'Noah came to design through music photography. A background in small, fast productions taught him to find a visual world in one location and a single light. He now directs campaigns across stills, motion and physical spaces.',
    expertise: 'Building image systems with a strong sense of atmosphere.',
    skills: ['Campaign concepts', 'Photography', 'Styling', 'Production direction'],
    project: 'after-hours',
  },
  {
    slug: 'aya-ito',
    name: 'Aya Ito',
    role: 'Brand Designer',
    image: 'team-3',
    base: 'Amsterdam',
    bio: 'Aya collects the printed things most people throw away: produce labels, train tickets and folding maps. Their directness informs her work on identities, from tiny packaging details to signs that fill a city block.',
    expertise: 'Flexible visual identities built around custom lettering.',
    skills: ['Type design', 'Logo systems', 'Print production', 'Packaging'],
    project: 'yuzu-club',
  },
  {
    slug: 'luca-morel',
    name: 'Luca Morel',
    role: 'Senior UI/UX Designer',
    image: 'team-4',
    base: 'Paris',
    bio: 'Luca trained in information design and spent his early career simplifying complex publishing tools. At PixelWave he turns interviews, sketches and usability tests into interfaces that feel easy on the first visit.',
    expertise: 'Research-led product design for content-rich platforms.',
    skills: ['UX research', 'Prototyping', 'Information architecture', 'Design systems'],
    project: 'forma-index',
  },
  {
    slug: 'imani-reed',
    name: 'Imani Reed',
    role: 'Motion Designer',
    image: 'team-5',
    base: 'Berlin',
    bio: 'Imani studied percussion before she started animating. She still taps out the length of a transition before opening a timeline. Her work gives marks, products and campaigns a recognizable sense of time.',
    expertise: 'Motion languages that move from small screens to large stages.',
    skills: ['2D animation', 'Motion identity', 'Storyboards', 'Title sequences'],
    project: 'soft-signal',
  },
  {
    slug: 'ren-park',
    name: 'Ren Park',
    role: 'Creative Developer',
    image: 'team-6',
    base: 'Seoul',
    bio: 'Ren builds the first version of an interaction before most people have finished describing it. His practice combines generative graphics with the less visible craft of fast loading, semantic markup and reliable keyboard input.',
    expertise: 'Lightweight interactive experiences and expressive frontend systems.',
    skills: ['JavaScript', 'React', 'Creative coding', 'Accessibility'],
    project: 'phase-shift',
  },
  {
    slug: 'elsa-berg',
    name: 'Elsa Berg',
    role: 'Digital Designer',
    image: 'team-7',
    base: 'Copenhagen',
    bio: 'Elsa brings a background in independent magazines to the screen. She works on editorial platforms and digital campaigns, finding a rhythm between image, caption and the quiet space that lets both breathe.',
    expertise: 'Digital storytelling for culture and lifestyle brands.',
    skills: ['Editorial design', 'Responsive layouts', 'Artworking', 'Image research'],
    project: 'elsewhere',
  },
]

export const testimonials = [
  {
    name: 'Theo Vidal',
    role: 'Product Director',
    image: 'client-1',
    project: 'phase-shift',
    service: 'Digital Experiences',
    quote:
      'We kept trying to explain the lens in words. PixelWave showed us one moving portrait and suddenly we knew how to introduce the product.',
  },
  {
    name: 'Zuri Ellis',
    role: 'Co-founder',
    image: 'client-2',
    project: 'soft-signal',
    service: 'Visual Identity',
    quote:
      'They listened to our headphones before they drew a thing. That tiny waveform on the box still feels like the first track we played in the studio.',
  },
  {
    name: 'Louisa Hart',
    role: 'Founder',
    image: 'client-3',
    project: 'serein',
    service: 'Art Direction',
    quote:
      'I remember seeing the first tests in a tray of water. A whole shelf of products finally made sense, without another line of copy on the bottle.',
  },
  {
    name: 'Jin Kwon',
    role: 'Creative Lead',
    image: 'client-4',
    project: 'after-hours',
    service: 'Motion & Animation',
    quote:
      'The film catches the moment when the city goes quiet and all you hear is your own pace. That was the feeling we had been chasing for months.',
  },
  {
    name: 'Alma Ruiz',
    role: 'Brand Manager',
    image: 'client-5',
    project: 'yuzu-club',
    service: 'Visual Identity',
    quote:
      'From a fridge full of cans down to a tiny fruit sticker, every piece has the same grin. We can keep making new things without losing it.',
  },
  {
    name: 'Simon Bell',
    role: 'Principal Architect',
    image: 'client-6',
    project: 'forma-index',
    service: 'Creative Development',
    quote:
      'Our old archive was a list of buildings. This one lets someone follow a material, a patch of light or a particular scale through the whole practice.',
  },
  {
    name: 'Nadia Silva',
    role: 'Festival Director',
    image: 'client-7',
    project: 'supercut',
    service: 'Motion & Animation',
    quote:
      'The cut from a poster on the street to the opening titles feels seamless. Our five programs finally look like they belong to one festival.',
  },
  {
    name: 'Eli Porter',
    role: 'Design Lead',
    image: 'client-8',
    project: 'orbit',
    service: 'Digital Experiences',
    quote:
      'They challenged our favorite chart and then sat with us until we found a better way to read a month. That patience changed the whole product.',
  },
]

export const demoStories = 'Sample testimonials from fictional clients.'
