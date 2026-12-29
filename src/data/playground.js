export const initialDesign = {
  format: 'landscape',
  palette: ['#10101a', '#f5f2ec', '#7957ff', '#55d8e8', '#ff705c'],
  type: { text: 'Make\nwaves.', family: 'Space Grotesk', size: 149, spacing: -7, align: 'left' },
  gradient: { colors: ['#211060', '#8151fc'], angle: 128 },
  shape: { name: 'Ripple', size: 67, rotation: 20, background: '#c8c2fc' },
  layout: { textColor: 1, shapeColor: 3, gradient: true, x: 75, y: 44 },
}

export const artFormats = {
  landscape: { label: 'Landscape', width: 1984, height: 1600 },
  square: { label: 'Square', width: 2000, height: 2000 },
  portrait: { label: 'Portrait', width: 1600, height: 2000 },
}
export const presets = ['soft-signal', 'phase-shift', 'serein', 'after-hours']

// Three supporting colors and a starting shape, paired with each case study's two core inks.
const applications = {
  vektor: ['#e2dbff', '#5535ff', '#b5a2f4', 'Orbits'],
  onda: ['#fff7e7', '#eb551b', '#ffc195', 'Wave'],
  serein: ['#eaf5e7', '#b4c960', '#ffffff', 'Flower'],
  rush: ['#fff3ef', '#9c270e', '#ff795c', 'Pulse'],
  yuzu: ['#ff7135', '#1f7ab7', '#ffe689', 'Flower'],
  forma: ['#a8a6a3', '#e7e0d7', '#fcfbf8', 'Pulse'],
  stem: ['#fdf7ee', '#799999', '#91bfbf', 'Ripple'],
  supercut: ['#13131a', '#3d67c5', '#f84742', 'Burst'],
  fieldwork: ['#ff6122', '#06249b', '#435cff', 'Diamond'],
  orbit: ['#248a8a', '#6eb5ad', '#dafff3', 'Orbits'],
  public: ['#f6f5cb', '#fed625', '#e1fe00', 'Wave'],
  fold: ['#f7f2ed', '#d5e9ee', '#95a2bd', 'Diamond'],
  elsewhere: ['#777358', '#a1a58c', '#2c341d', 'Rings'],
  tide: ['#e4eff8', '#b6d1d4', '#6da7c3', 'Ripple'],
  hour: ['#986d5a', '#a75d42', '#140c12', 'Rings'],
}

export function paletteOf(project) {
  const [accent, mid, light] = applications[project.cover] || ['#c4c4c4', '#8d8d8d', '#eeeeee']
  return [project.color, project.ink, accent, mid, light]
}

export function remix(project) {
  if (!project) return initialDesign
  const palette = paletteOf(project)
  const size = Math.min(147, Math.floor(754 / project.word.length))
  return {
    ...initialDesign,
    palette,
    gradient: { colors: [palette[0], palette[4]], angle: 140 },
    shape: {
      ...initialDesign.shape,
      background: palette[0],
      name: applications[project.cover]?.[3] || 'Burst',
      size: 61,
      rotation: 0,
    },
    type: {
      ...initialDesign.type,
      text: project.word,
      size,
      spacing: -Math.round(0.05 * size),
      align: 'center',
    },
    layout: { ...initialDesign.layout, shapeColor: 2, x: 50, y: 50 },
  }
}

export const fonts = ['Space Grotesk', 'Inter', 'Georgia', 'Courier New', 'Arial']
export const shapes = ['Burst', 'Flower', 'Orbits', 'Wave', 'Diamond', 'Rings', 'Ripple', 'Pulse']
export const tools = ['Color', 'Typography', 'Gradient', 'Shape', 'Composition']
export const toolDescriptions = {
  Color: 'Build a five-color palette. Pick a color to change it, or copy its HEX value.',
  Typography: 'Edit the headline and set the type for your composition.',
  Gradient: 'Blend two to four colors. The CSS is yours to take.',
  Shape: 'Adjust the form and its solid background. Select Solid in Composition to use this background.',
  Composition: 'Drag the shape on the canvas or use the sliders. Save locally or export your artwork.',
}
