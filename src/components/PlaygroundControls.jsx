import { useState } from 'react'
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
} from 'lucide-react'
import { fonts, shapes, toolDescriptions } from '../data/playground'
import { useCollection } from '../context/LocalData'
import { Button, CopyButton, Select } from './UI'
import { gradientCode, Shape } from './PlaygroundArt'

const randomColor = () =>
  `#${Math.floor(Math.random() * 16777216)
    .toString(16)
    .padStart(6, '0')}`
const replaceAt = (list, index, item) => list.map((value, i) => (i === index ? item : value))

export function PlaygroundPanel({ tool, reset, children }) {
  return (
    <section className="playground-panel enter">
      <div className="tool-title">
        <h2 className="subhead">{tool === 'Composition' ? 'Creative composition' : tool}</h2>
        <button
          className="reset-tool"
          type="button"
          aria-label={`Reset ${tool.toLowerCase()}`}
          onClick={reset}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
      <p className="tool-description muted">{toolDescriptions[tool]}</p>
      {children}
    </section>
  )
}

function Range({ label, value, min, max, unit, change }) {
  return (
    <label className="range-control">
      <span>
        {label}
        <span className="mono">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  )
}

export function ColorPicker({ label, color, onChange, copy = false }) {
  return (
    <div className="color-picker">
      <label>
        <input type="color" aria-label={label} value={color} onChange={(e) => onChange(e.target.value)} />
        <span>{label}</span>
      </label>
      {copy ? (
        <CopyButton label={`Copy ${color.toUpperCase()}`} className="mono" text={color.toUpperCase()}>
          {color}
        </CopyButton>
      ) : (
        <span className="mono">{color}</span>
      )}
    </div>
  )
}

function Pigments({ label, palette, value, onChange }) {
  return (
    <div className="pigment-control">
      <span>{label}</span>
      <div role="group" aria-label={label}>
        {palette.map((color, i) => (
          <button
            key={i}
            type="button"
            title={color}
            aria-label={`${label} ${i + 1}, ${color}`}
            aria-pressed={value === i}
            onClick={() => onChange(i)}
          >
            <span style={{ backgroundColor: color }} />
          </button>
        ))}
      </div>
    </div>
  )
}

export function PaletteControls({ palette, update }) {
  const { records, add, remove } = useCollection('palettes')
  const existing = records.find((record) => record.colors?.join() === palette.join())
  return (
    <>
      {palette.map((color, i) => (
        <ColorPicker
          key={i}
          label={`Color ${i + 1}`}
          color={color}
          copy
          onChange={(next) => update(replaceAt(palette, i, next))}
        />
      ))}
      <div className="actions tool-actions">
        <Button variant="dark" icon={Shuffle} onClick={() => update(palette.map(randomColor))}>
          Randomize
        </Button>
        <Button
          variant="outline"
          icon={existing ? Check : Heart}
          disabled={!!existing}
          onClick={() => add({ colors: palette })}
        >
          {existing ? 'Saved' : 'Save palette'}
        </Button>
      </div>
      {records.length > 0 && (
        <div className="favorites">
          <h3>Favorite palettes ({records.length})</h3>
          {records.map(({ id, colors }, i) => (
            <div key={id} className="favorite-row">
              <button
                aria-label={`Load palette ${i + 1}`}
                className="favorite-load"
                onClick={() => update(colors)}
              >
                {colors.map((color, k) => (
                  <i key={k} style={{ backgroundColor: color }} />
                ))}
              </button>
              <button
                className="favorite-remove"
                aria-label={`Delete palette ${i + 1}`}
                onClick={() => remove(id)}
              >
                <Trash2 size={19} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export function TypographyControls({ design, patch }) {
  const { type, layout, palette } = design
  return (
    <>
      <label className="sample-field">
        Sample headline
        <textarea
          value={type.text}
          maxLength={64}
          rows={2}
          onChange={(e) => patch('type', { text: e.target.value })}
        />
      </label>
      <div className="type-tools">
        <Select
          label="Font family"
          value={type.family}
          onChange={(family) => patch('type', { family })}
          options={fonts}
        />
        <div className="alignment" role="group" aria-label="Text alignment">
          {[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => {
            const align = ['left', 'center', 'right'][i]
            return (
              <button
                key={align}
                aria-label={`Align ${align}`}
                aria-pressed={type.align === align}
                onClick={() => patch('type', { align })}
              >
                <Icon size={19} />
              </button>
            )
          })}
        </div>
      </div>
      <Range
        label="Font size"
        value={type.size}
        min={20}
        max={196}
        unit="px"
        change={(size) => patch('type', { size })}
      />
      <Range
        label="Letter spacing"
        value={type.spacing}
        min={-12}
        max={26}
        unit="px"
        change={(spacing) => patch('type', { spacing })}
      />
      <Pigments
        label="Text color"
        palette={palette}
        value={layout.textColor}
        onChange={(textColor) => patch('layout', { textColor })}
      />
    </>
  )
}

export function GradientControls({ gradient, update }) {
  const { colors, angle } = gradient
  return (
    <>
      {colors.map((color, index) => (
        <ColorPicker
          key={index}
          label={`Stop ${index + 1}`}
          color={color}
          onChange={(next) => update({ colors: replaceAt(colors, index, next) })}
        />
      ))}
      <div className="stop-buttons">
        {colors.length < 4 && (
          <button onClick={() => update({ colors: [...colors, randomColor()] })}>
            <Plus size={16} />
            Add color
          </button>
        )}
        {colors.length > 2 && (
          <button onClick={() => update({ colors: colors.slice(0, -1) })}>
            <Minus size={16} />
            Remove last
          </button>
        )}
      </div>
      <Range
        label="Gradient direction"
        value={angle}
        min={0}
        max={360}
        unit="deg"
        change={(angle) => update({ angle })}
      />
      <code className="gradient-code">background: {gradientCode(gradient)};</code>
      <div className="actions tool-actions">
        <Button variant="dark" icon={Shuffle} onClick={() => update({ colors: colors.map(randomColor) })}>
          Randomize
        </Button>
        <CopyButton className="btn btn-outline" text={`background: ${gradientCode(gradient)};`}>
          Copy CSS
        </CopyButton>
      </div>
    </>
  )
}

export function ShapeControls({ design, patch }) {
  const { shape, palette, layout } = design
  return (
    <>
      <div className="shape-options" role="group" aria-label="Shape">
        {shapes.map((name) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={shape.name === name}
            onClick={() => patch('shape', { name })}
            title={name}
          >
            <Shape name={name} />
          </button>
        ))}
      </div>
      <Range
        label="Shape size"
        value={shape.size}
        min={12}
        max={125}
        unit="%"
        change={(size) => patch('shape', { size })}
      />
      <Range
        label="Rotation"
        value={shape.rotation}
        min={0}
        max={360}
        unit="deg"
        change={(rotation) => patch('shape', { rotation })}
      />
      <Pigments
        label="Shape color"
        palette={palette}
        value={layout.shapeColor}
        onChange={(shapeColor) => patch('layout', { shapeColor })}
      />
      <ColorPicker
        label="Background color"
        color={shape.background}
        onChange={(background) => patch('shape', { background })}
      />
    </>
  )
}

export function CompositionControls({ design, update, save }) {
  const { layout, palette } = design
  const [name, setName] = useState('')
  return (
    <>
      <div className="background-control">
        <span>Background</span>
        <div className="alignment">
          <button
            aria-pressed={layout.gradient}
            aria-label="Gradient background"
            onClick={() => update({ gradient: true })}
          >
            Gradient
          </button>
          <button aria-pressed={!layout.gradient} onClick={() => update({ gradient: false })}>
            Solid
          </button>
        </div>
      </div>
      <Pigments
        label="Text color"
        palette={palette}
        value={layout.textColor}
        onChange={(textColor) => update({ textColor })}
      />
      <Pigments
        label="Shape color"
        palette={palette}
        value={layout.shapeColor}
        onChange={(shapeColor) => update({ shapeColor })}
      />
      <Range
        label="Horizontal position"
        value={layout.x}
        min={0}
        max={100}
        unit="%"
        change={(x) => update({ x })}
      />
      <Range
        label="Vertical position"
        value={layout.y}
        min={0}
        max={100}
        unit="%"
        change={(y) => update({ y })}
      />
      <form
        className="save-art"
        onSubmit={(e) => {
          e.preventDefault()
          if (save(name.trim())) setName('')
        }}
      >
        <input
          aria-label="Composition name"
          maxLength={48}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Untitled"
        />
        <Button type="submit" variant="dark" icon={Plus}>
          Save composition
        </Button>
      </form>
    </>
  )
}
