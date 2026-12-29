import { pages } from '../data/pages'
import { useRef, useState } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, FolderOpen, Pencil, Trash2 } from 'lucide-react'
import { Fields, FormSuccess, useForm } from '../components/Forms'
import { BriefTools, ReferenceChooser, ReferenceStrip } from '../components/BriefTools'
import { useShortlist } from '../components/SaveProject'
import { Button, Label, Page, Title } from '../components/UI'
import { useCollection } from '../context/LocalData'
import { wizardSteps, localNote } from '../data/forms'
import { services } from '../data/services'
import { dateLabel, reduced, two } from '../utils/format'

function Brief({ data, onEdit }) {
  return (
    <dl className="brief-list">
      {wizardSteps.slice(0, -1).map((step, index) => (
        <div key={step.key}>
          <dt>{step.label}</dt>
          <dd>
            {step.fields
              ? step.fields.map(({ name }) => data[name] && <span key={name}>{data[name]}</span>)
              : data[step.key]}
            {step.key === 'details' && data.references?.length > 0 && (
              <ReferenceStrip items={data.references} />
            )}
          </dd>
          {onEdit && (
            <button type="button" onClick={() => onEdit(index)} aria-label={`Edit ${step.label}`}>
              <Pencil size={17} />
            </button>
          )}
        </div>
      ))}
    </dl>
  )
}

function SavedInquiries({ records, remove, close }) {
  const [confirm, setConfirm] = useState(null)
  return (
    <section className="saved-briefs enter">
      <h2 className="statement">Saved inquiries</h2>
      <p className="demo-note">These briefs are private to this browser. No information was sent.</p>
      {!records.length && (
        <p className="my-12" role="status">
          No inquiries saved on this device yet.
        </p>
      )}
      {records.map((item) => (
        <details key={item.id}>
          <summary>
            <span>
              <strong>{item.service}</strong>
              <small>
                {item.company} / {dateLabel(item.created)}
              </small>
            </span>
            <ChevronDown size={20} />
          </summary>
          <Brief data={item} />
          <BriefTools data={item} />
          {confirm === item.id ? (
            <div className="delete-confirm">
              <p>Delete this inquiry from this browser?</p>
              <button
                className="danger"
                onClick={() => {
                  if (remove(item.id)) setConfirm(null)
                }}
              >
                Confirm delete
              </button>
              <button onClick={() => setConfirm(null)}>Cancel</button>
            </div>
          ) : (
            <button className="danger" onClick={() => setConfirm(item.id)}>
              <Trash2 size={17} />
              Delete inquiry
            </button>
          )}
        </details>
      ))}
      <Button variant="outline" onClick={close} icon={ArrowLeft}>
        Back to planner
      </Button>
    </section>
  )
}

function StepProgress({ index }) {
  return (
    <div className="step-progress">
      <div className="flex items-center justify-between gap-3 mono">
        <span>
          Step {two(index + 1)} / {two(wizardSteps.length)}
        </span>
        <span className="muted">{wizardSteps[index].label}</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={wizardSteps.length}
        aria-valuenow={index + 1}
        aria-label="Project inquiry progress"
        className="segments"
      >
        {wizardSteps.map((step, i) => (
          <i key={step.key} className={i <= index ? 'done' : ''} />
        ))}
      </div>
    </div>
  )
}

function ChoiceFields({ step, form }) {
  const { key, options } = step
  return (
    <>
      <fieldset className="choice-grid">
        <legend className="sr-only">{step.question}</legend>
        {options.map((text) => (
          <label className="choice" key={text}>
            <input
              type="radio"
              className="sr-only"
              required
              name={key}
              checked={form.values[key] === text}
              value={text}
              onChange={() => form.update(key, text)}
              aria-invalid={!!form.errors[key]}
              aria-describedby={form.errors[key] ? 'choice-error' : undefined}
            />
            <span>{text}</span>
            <i>
              <Check strokeWidth={2.4} size={15} />
            </i>
          </label>
        ))}
      </fieldset>
      {form.errors[key] && (
        <p id="choice-error" className="error" role="alert">
          {form.errors[key]}
        </p>
      )}
    </>
  )
}

export function ProjectWizard() {
  const [params] = useSearchParams()
  const service = services.find((item) => item.slug === params.get('service'))
  const form = useForm(service ? { service: service.name } : {})
  const { state } = useLocation()
  const { projects: saved } = useShortlist()
  const { records: compositions } = useCollection('compositions')
  const [references, setReferences] = useState(() => {
    const selected = saved.map(({ slug }) => ({ slug }))
    const artwork = compositions.find((record) => record.id === state?.composition)
    if (artwork) selected.unshift({ id: artwork.id, design: artwork.design, name: artwork.name })
    return selected
  })
  const { records, add, remove } = useCollection('inquiries')
  const [index, setIndex] = useState(0)
  const [history, setHistory] = useState(false)
  const [success, setSuccess] = useState(null)
  const [editing, setEditing] = useState(false)
  const panel = useRef(null)
  const step = wizardSteps[index]
  const review = index === wizardSteps.length - 1
  function focusPanel() {
    requestAnimationFrame(() => {
      const node = panel.current
      if (!node) return
      node.focus({ preventScroll: true })
      if (node.getBoundingClientRect().top < 85 || window.innerWidth < 860)
        node.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth', block: 'start' })
    })
  }
  function changeStep(next, edit = false) {
    setEditing(edit)
    setIndex(next)
    focusPanel()
  }
  function submit(e) {
    e.preventDefault()
    if (review) {
      const completed = { ...form.values, references }
      if (add(completed)) {
        setSuccess({ ...completed, created: new Date().toISOString() })
        focusPanel()
      }
      return
    }
    if (form.validate(step.fields || [{ name: step.key, options: step.options }]))
      changeStep(editing ? wizardSteps.length - 1 : index + 1)
  }
  function reset() {
    form.reset()
    setReferences(saved.map(({ slug }) => ({ slug })))
    setSuccess(null)
    changeStep(0)
  }
  function toggleHistory() {
    setHistory(!history)
    focusPanel()
  }
  return (
    <Page {...pages.planner.meta}>
      <div className="wrap planner">
        <header>
          <Label>Project planner</Label>
          <Title>Start a project</Title>
          <p className="lead">{pages.planner.intro}</p>
          {!history && !success && references.length > 0 && index < 4 && (
            <div className="brief-intro-note">
              <ReferenceStrip items={references.slice(0, 3)} />
              <span>
                {references.length} visual {references.length === 1 ? 'reference' : 'references'} included.
                Edit in step 5.
              </span>
            </div>
          )}
          <button type="button" className="text-link" onClick={toggleHistory}>
            {history ? 'Return to planner' : `Saved inquiries (${records.length})`}
            <FolderOpen size={19} />
          </button>
        </header>
        <div className="planner-panel" ref={panel} tabIndex={-1}>
          {history ? (
            <SavedInquiries records={records} remove={remove} close={toggleHistory} />
          ) : success ? (
            <>
              <FormSuccess
                title="Project inquiry saved"
                message="Your demo brief is saved in this browser. Nothing has been transmitted to a studio."
                reset={reset}
                label="Start a new brief"
              />
              <BriefTools data={success} />
              <button className="text-link mt-5" onClick={toggleHistory}>
                View saved inquiries <ArrowRight size={17} />
              </button>
            </>
          ) : (
            <form ref={form.ref} onSubmit={submit} noValidate>
              <StepProgress index={index} />
              <div key={index} className="planner-step enter">
                <h2 className="statement" aria-live="polite">
                  {step.question}
                </h2>
                {step.hint && <p className="step-hint muted">{step.hint}</p>}
                {step.options && <ChoiceFields form={form} step={step} />}
                {step.fields && <Fields form={form} fields={step.fields} />}
                {step.key === 'details' && (
                  <ReferenceChooser references={references} update={setReferences} />
                )}
                {review && (
                  <Brief data={{ ...form.values, references }} onEdit={(i) => changeStep(i, true)} />
                )}
              </div>
              <div className="planner-actions">
                {index > 0 && (
                  <button type="button" onClick={() => changeStep(index - 1)}>
                    <ArrowLeft size={18} /> Back
                  </button>
                )}
                <Button type="submit" icon={review ? Check : ArrowRight} variant="dark">
                  {review ? 'Submit Inquiry' : editing ? 'Update review' : 'Continue'}
                </Button>
              </div>
              <p className="demo-note">{localNote}</p>
            </form>
          )}
        </div>
      </div>
    </Page>
  )
}
