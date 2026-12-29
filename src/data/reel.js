import { studio } from './site'
import { projectBySlug } from './projects'

const campaign = (slug, start, effect, images) => {
  const { title, word } = projectBySlug(slug)
  return { name: title, to: `/work/${slug}`, start, effect, word, images }
}

// Cue times are in seconds. The instrumental score is at 120 beats per minute.
export const reel = {
  title: 'Studio showreel',
  soundtrack: [
    ['/sound/phase.ogg', 'audio/ogg; codecs=opus'],
    ['/sound/phase.mp3', 'audio/mpeg'],
  ],
  duration: 30,
  scenes: [
    { name: 'Studio reel', to: '/work', word: studio.name, start: 0, effect: 'open', images: ['flux'] },
    campaign('phase-shift', 2, 'velocity', ['shift', 'vektor', 'vektor-case']),
    campaign('soft-signal', 6, 'pulse', ['onda', 'onda-case']),
    campaign('serein', 10, 'bloom', ['serein-case', 'serein']),
    campaign('after-hours', 14, 'sprint', ['night', 'rush']),
    campaign('yuzu-club', 18, 'lemon', ['yuzu', 'yuzu-case']),
    campaign('forma-index', 22, 'space', ['forma', 'room']),
    {
      name: 'Experiments',
      to: '/experiments',
      word: 'Play.',
      start: 26,
      effect: 'lab',
      images: ['bend', 'signal', 'echo'],
    },
    { name: 'Explore our work', to: '/work', word: studio.name, start: 28, effect: 'end', images: ['flux'] },
  ],
}

export function sceneAt(seconds) {
  return reel.scenes.findLast((scene) => seconds >= scene.start) || reel.scenes[0]
}
