import { artFormats } from '../data/playground'

export function Shape({ name }) {
  const copies = (count, draw) =>
    Array.from({ length: count }, (_, index) => (
      <g key={index} transform={`rotate(${(360 * index) / count} 50 50)`}>
        {draw}
      </g>
    ))
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      {name === 'Burst' && copies(16, <path d="M46 0H54L53 51H47Z" />)}
      {name === 'Flower' && copies(9, <ellipse cx="50" cy="27" rx="14" ry="27" />)}
      {name === 'Orbits' &&
        copies(
          9,
          <ellipse cx="50" cy="50" rx="17" ry="47" fill="none" stroke="currentColor" strokeWidth="2.5" />,
        )}
      {name === 'Wave' &&
        [0, 19, 38, 57].map((y) => (
          <path
            key={y}
            transform={`translate(0 ${y})`}
            d="M2 16 Q26 -4 50 16 T98 16 V29 Q74 49 50 29 T2 29Z"
          />
        ))}
      {name === 'Diamond' && (
        <path d="M50 0C58 33 67 42 100 50C67 58 58 67 50 100C42 67 33 58 0 50C33 42 42 33 50 0" />
      )}
      {name === 'Rings' &&
        Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx="50" cy="50" r={47 - 7 * i} fill="none" stroke="currentColor" strokeWidth="4" />
        ))}
      {name === 'Ripple' &&
        Array.from({ length: 40 }, (_, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="50"
            rx={45 - i * 0.57}
            ry={22 - i * 0.31}
            strokeWidth=".68"
            transform={`rotate(${i * 4.8} 50 50)`}
            stroke="currentColor"
            fill="none"
          />
        ))}
      {name === 'Pulse' &&
        Array.from({ length: 12 }, (_, i) => {
          const h = 28 + 66 * Math.sin((i * Math.PI) / 6) ** 2
          return <rect key={i} x={3 + i * 8} y={50 - h / 2} width="6" height={h} rx="3" />
        })}
    </svg>
  )
}

export function gradientCode({ angle, colors }) {
  return `linear-gradient(${angle}deg, ${colors.join(', ')})`
}

export function PlaygroundArt({ design, tool = 'Composition' }) {
  const { palette, type, shape, gradient, layout } = design
  const { width, height } = artFormats[design.format] || artFormats.landscape
  const ratio = width / height
  const composed = tool === 'Composition'
  if (tool === 'Color')
    return (
      <div className="canvas-palette" style={{ aspectRatio: ratio }} aria-label="Palette preview" role="img">
        {palette.map((color, i) => (
          <i key={i} style={{ backgroundColor: color }} />
        ))}
      </div>
    )
  const background =
    tool === 'Gradient' || ((composed || tool === 'Typography') && layout.gradient)
      ? gradientCode(gradient)
      : shape.background
  return (
    <div
      className="artboard"
      style={{ background, aspectRatio: ratio }}
      role="img"
      aria-label={composed ? `${type.text} with ${shape.name}` : `${tool} preview`}
    >
      {(composed || tool === 'Shape') && (
        <div
          className="artboard-shape"
          style={{
            width: `${shape.size}%`,
            color: palette[layout.shapeColor],
            transform: `translate(-50%,-50%) rotate(${shape.rotation}deg)`,
            left: composed ? `${layout.x}%` : '50%',
            top: composed ? `${layout.y}%` : '50%',
          }}
        >
          <Shape name={shape.name} />
        </div>
      )}
      {(composed || tool === 'Typography') && (
        <div
          className="artboard-type"
          style={{
            fontFamily: `"${type.family}",sans-serif`,
            fontSize: `${type.size / 6.4}cqw`,
            letterSpacing: `${type.spacing / 6.4}cqw`,
            textAlign: type.align,
            color: palette[layout.textColor],
          }}
        >
          {type.text}
        </div>
      )}
    </div>
  )
}
