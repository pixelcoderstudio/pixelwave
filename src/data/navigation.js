import { services } from './services'

const disciplines = services.map((item) => [item.name, `/services/${item.slug}`])

export const links = [
  ['Home', '/'],
  [
    'Studio',
    '/about',
    [
      ['About the Studio', '/about'],
      ['Our Process', '/process'],
      ['Studio Team', '/team'],
      ['Client Stories', '/client-stories'],
      ['Careers', '/careers'],
      ['FAQ', '/faq'],
    ],
  ],
  ['Services', '/services', [['All Services', '/services'], ...disciplines]],
  ['Work', '/work'],
  [
    'Experiments',
    '/experiments',
    [
      ['Studio Experiments', '/experiments'],
      ['Interactive Playground', '/playground'],
    ],
  ],
  ['Journal', '/journal'],
  ['Contact', '/contact'],
]

export const footerLinks = [
  [
    'Explore',
    [
      ['Studio', '/about'],
      ['Work', '/work'],
      ['Experiments', '/experiments'],
      ['Playground', '/playground'],
      ['Journal', '/journal'],
      ['Contact', '/contact'],
    ],
  ],
  [
    'Studio',
    [
      ['Our Process', '/process'],
      ['Studio Team', '/team'],
      ['Client Stories', '/client-stories'],
      ['Careers', '/careers'],
      ['FAQ', '/faq'],
      ['Start a Project', '/start-a-project'],
    ],
  ],
  ['Services', disciplines],
]
