import { services } from './services'

const name = { name: 'name', label: 'Full name', autoComplete: 'name', placeholder: 'Your name' }
const email = {
  name: 'email',
  label: 'Email',
  autoComplete: 'email',
  type: 'email',
  placeholder: 'you@example.com',
}
const website = {
  name: 'website',
  label: 'Website',
  type: 'url',
  placeholder: 'https://',
  autoComplete: 'url',
  optional: true,
}
export const contactFields = [
  { ...name, label: 'Name' },
  email,
  { name: 'subject', label: 'Subject', placeholder: 'What is this about?' },
  {
    name: 'type',
    label: 'Inquiry type',
    options: ['General inquiry', 'Project question', 'Collaboration', 'Press & events', 'Other'],
  },
  { name: 'message', label: 'Message', type: 'textarea', placeholder: 'Write your message here...' },
]
export const applicationFields = [
  name,
  email,
  { ...website, name: 'portfolio', label: 'Portfolio URL', optional: false },
  { name: 'location', label: 'Location', placeholder: 'City or time zone', optional: true },
  { name: 'message', label: 'Cover note', type: 'textarea' },
]
export const wizardSteps = [
  {
    key: 'service',
    label: 'Service',
    question: 'Choose a service',
    options: [...services.map((item) => item.name), 'Multiple Services'],
  },
  {
    key: 'type',
    label: 'Project type',
    question: 'What are you making?',
    options: ['New Brand', 'Website', 'Digital Product', 'Campaign', 'Interactive Experience', 'Other'],
  },
  {
    key: 'budget',
    label: 'Budget',
    question: 'What is your budget?',
    hint: 'Choose the closest range in USD. No payment is required.',
    options: ['Under $500', '$500\u2013$1,500', '$1,500\u2013$3,000', '$3,000\u2013$5,000', '$5,000+'],
  },
  {
    key: 'timeline',
    label: 'Timeline',
    question: 'When do you need it?',
    options: ['ASAP', '2\u20134 Weeks', '1\u20132 Months', '3+ Months', 'Flexible'],
  },
  {
    key: 'details',
    label: 'Project details',
    question: 'Tell us about the idea',
    fields: [
      {
        name: 'details',
        label: 'Project details',
        type: 'textarea',
        placeholder: 'What would you like to create? Share the idea, audience and goals.',
      },
    ],
  },
  {
    key: 'contact',
    label: 'Contact information',
    question: 'Who is behind it?',
    fields: [
      name,
      email,
      {
        name: 'company',
        label: 'Company',
        placeholder: 'Studio or company name',
        autoComplete: 'organization',
      },
      website,
    ],
  },
  { key: 'review', label: 'Review', question: 'Review your brief' },
]

export const contactIntro =
  'PixelWave is an independent creative studio working worldwide. For partnerships, press or a first hello, start here.'
export const localNote = 'Frontend demo. Saved only in this browser, never sent. Use sample information.'
