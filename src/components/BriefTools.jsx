import { useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { Check, ChevronDown, Download, Printer } from 'lucide-react'
import { Art, Mark } from './UI'
import { PlaygroundArt } from './PlaygroundArt'
import { projects, projectBySlug } from '../data/projects'
import { studio } from '../data/site'
import { wizardSteps } from '../data/forms'
import { useCollection } from '../context/LocalData'
import { dateLabel } from '../utils/format'
import { downloadFile, fileSlug } from '../utils/download'

const referenceKey = (ref) => ref.slug || ref.id
const referenceName = (ref) => projectBySlug(ref.slug)?.title || ref.name || ref.slug

function ReferenceArt({ item, eager = false }) {
  const project = projectBySlug(item.slug)
  if (project) return <Art name={project.cover} eager={eager} thumbnail alt="" />
  if (item.design) return <PlaygroundArt design={item.design} />
  return (
    <span className="art-fallback">
      <Mark />
    </span>
  )
}

export function ReferenceStrip({ items, eager = false }) {
  return (
    <div className="reference-strip">
      {items.map((item) => (
        <figure key={referenceKey(item)}>
          <ReferenceArt item={item} eager={eager} />
          <figcaption>{referenceName(item)}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export function ReferenceChooser({ references, update }) {
  const { records } = useCollection('compositions')
  const [open, setOpen] = useState(false)
  const selected = (item) => references.some((ref) => referenceKey(item) === referenceKey(ref))
  function toggle(item) {
    if (selected(item)) update(references.filter((ref) => referenceKey(item) !== referenceKey(ref)))
    else update([...references, item])
  }
  const choices = records.map(({ id, name, design }) => ({ id, name, design }))
  const groups = [
    ['Your compositions', choices],
    ['Studio projects', projects.map(({ slug }) => ({ slug }))],
  ]
  return (
    <section className="reference-chooser">
      <h3>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="reference-picker"
        >
          Visual references ({references.length}) <ChevronDown size={19} />
        </button>
      </h3>
      <p className="muted">
        {references.length
          ? 'Edit the selection for this brief without changing your saved work.'
          : 'Optional. Pick projects or saved compositions to illustrate your idea.'}
      </p>
      {references.length > 0 && !open && <ReferenceStrip items={references} />}
      <div hidden={!open} id="reference-picker">
        {groups.map(
          ([label, items]) =>
            items.length > 0 && (
              <div key={label}>
                <h4 className="mono mt-6 mb-3">{label}</h4>
                <div className="reference-choices">
                  {items.map((item) => (
                    <button
                      type="button"
                      key={referenceKey(item)}
                      aria-label={`Include ${referenceName(item)}`}
                      aria-pressed={selected(item)}
                      onClick={() => toggle(item)}
                    >
                      <ReferenceArt item={item} />
                      {selected(item) && (
                        <i>
                          <Check size={17} />
                        </i>
                      )}
                      <span>{referenceName(item)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ),
        )}
        <div className="flex flex-wrap justify-between gap-3 mt-4">
          <button
            type="button"
            disabled={!references.length}
            className="text-link"
            onClick={() => update([])}
          >
            Clear selection
          </button>
          <button type="button" className="text-link" onClick={() => setOpen(false)}>
            Done <Check size={17} />
          </button>
        </div>
      </div>
    </section>
  )
}

function briefRows(data) {
  return wizardSteps
    .slice(0, -1)
    .flatMap((step) => step.fields || [{ name: step.key, label: step.label }])
    .filter((field) => data[field.name])
    .map(({ label, name }) => [label, data[name]])
}

function downloadBrief(data) {
  const lines = [
    `${studio.name} / Creative brief`,
    dateLabel(data.created),
    ...briefRows(data).map(([label, value]) => `${label}\n${value}`),
  ]
  if (data.references?.length) {
    lines.push('Visual references')
    data.references.forEach((item) => {
      const url = item.slug
        ? `${window.location.origin}/work/${item.slug}`
        : `Playground palette: ${item.design.palette.join(', ')}`
      lines.push(`${referenceName(item)}\n${url}`)
    })
  }
  lines.push('Local demonstration brief. Not submitted to a studio.', studio.credit)
  downloadFile(
    new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' }),
    `${fileSlug(studio.name)}-brief-${fileSlug(data.company)}.txt`,
  )
}

function PrintBrief({ data }) {
  return createPortal(
    <article className="print-brief" aria-hidden="true">
      <div>
        <Mark />
        {studio.name}
      </div>
      <h1>Creative brief</h1>
      <p>{dateLabel(data.created)} / Local demonstration</p>
      <dl>
        {briefRows(data).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {data.references?.length > 0 && (
        <>
          <h2>Visual references</h2>
          <ReferenceStrip items={data.references} eager />
        </>
      )}
      <p>{studio.credit}</p>
    </article>,
    document.body,
  )
}

export function BriefTools({ data }) {
  const [printing, setPrinting] = useState(false)
  async function printBrief() {
    // Print only this record, even if several saved briefs are expanded.
    flushSync(() => setPrinting(true))
    const pictures = [...document.querySelectorAll('.print-brief img')]
    await Promise.allSettled(pictures.map((img) => img.decode()))
    const end = () => setPrinting(false)
    window.addEventListener('afterprint', end, { once: true })
    window.print()
  }
  return (
    <div className="brief-tools">
      <button type="button" onClick={() => downloadBrief(data)}>
        <Download size={17} /> Download TXT
      </button>
      <button type="button" onClick={printBrief}>
        <Printer size={17} /> Print / Save PDF
      </button>
      {printing && <PrintBrief data={data} />}
    </div>
  )
}
