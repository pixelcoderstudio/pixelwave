import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, RotateCcw } from 'lucide-react'
import { contactFields, applicationFields, localNote } from '../data/forms'
import { useCollection } from '../context/LocalData'
import { Button } from './UI'

function validURL(value) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.')
  } catch {
    return false
  }
}

export function useForm(initial = {}) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const ref = useRef(null)
  function update(name, value) {
    setValues((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: null }))
  }
  function validate(fields) {
    const issues = {}
    for (const field of fields) {
      const { name, type, options, optional } = field
      const value = values[name]?.trim() || ''
      if (!optional && !value) issues[name] = options ? 'Please select an option.' : 'This field is required.'
      else if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        issues[name] = 'Enter a valid email address.'
      else if (type === 'url' && value && !validURL(value))
        issues[name] = 'Enter a full URL starting with https:// or http://.'
    }
    setErrors(issues)
    const firstIssue = Object.keys(issues)[0]
    if (firstIssue) {
      ref.current?.querySelector(`[name="${firstIssue}"]`)?.focus()
      return false
    }
    setValues((old) => Object.fromEntries(Object.entries(old).map(([key, text]) => [key, text.trim()])))
    return true
  }
  return {
    ref,
    values,
    errors,
    update,
    validate,
    reset: () => {
      setValues(initial)
      setErrors({})
    },
  }
}

export function Fields({ fields, form }) {
  const prefix = useId()
  return (
    <div className="field-grid">
      {fields.map(({ name, label, placeholder, options, type, optional, autoComplete }) => {
        const error = form.errors[name]
        const id = `${prefix}-${name}`
        const props = {
          name,
          id,
          required: !optional,
          value: form.values[name] || '',
          onChange: (e) => form.update(name, e.target.value),
          'aria-invalid': !!error,
          'aria-describedby': error ? `${id}-error` : undefined,
        }
        return (
          <div key={name} className={`form-field ${type === 'textarea' ? 'field-wide' : ''}`}>
            <label htmlFor={id}>
              {label}
              {optional && <span className="muted"> (optional)</span>}
            </label>
            {options ? (
              <div className="relative">
                <select {...props}>
                  <option value="">Choose a type</option>
                  {options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <ChevronDown size={17} />
              </div>
            ) : type === 'textarea' ? (
              <textarea {...props} rows={5} maxLength={5000} placeholder={placeholder} />
            ) : (
              <input
                {...props}
                type={type || 'text'}
                maxLength={type === 'url' ? 600 : 180}
                placeholder={placeholder}
                autoComplete={autoComplete}
              />
            )}
            {error && (
              <p className="error" role="alert" id={`${id}-error`}>
                {error}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function FormSuccess({ title, message, reset, label }) {
  const panel = useRef(null)
  useEffect(() => {
    panel.current?.focus()
  }, [])
  return (
    <div className="success-state enter" role="status" tabIndex={-1} ref={panel}>
      <span className="success-mark">
        <Check size={32} />
      </span>
      <h2 className="subhead">{title}</h2>
      <p>{message}</p>
      <Button variant="outline" icon={RotateCcw} onClick={reset}>
        {label}
      </Button>
    </div>
  )
}

function DemoForm({ fields, job }) {
  const [complete, setComplete] = useState(false)
  const form = useForm()
  const { add } = useCollection(job ? 'applications' : 'messages')
  function submit(event) {
    event.preventDefault()
    if (!form.validate(fields)) return
    const values = Object.fromEntries(Object.entries(form.values).map(([key, value]) => [key, value.trim()]))
    if (add(job ? { ...values, job: job.title } : values)) setComplete(true)
  }
  if (complete)
    return (
      <FormSuccess
        title={job ? 'Application saved' : 'Message saved'}
        message={
          job
            ? `Your demo application for ${job.title} is stored in this browser only. Nothing was sent to a hiring team.`
            : 'Your message is stored in this browser only. Nothing was sent to the studio.'
        }
        label={job ? 'New application' : 'Write another message'}
        reset={() => {
          form.reset()
          setComplete(false)
        }}
      />
    )
  return (
    <form onSubmit={submit} ref={form.ref} noValidate className="demo-form">
      <Fields fields={fields} form={form} />
      <p className="demo-note">{localNote}</p>
      <Button variant="dark" type="submit">
        {job ? 'Submit Application' : 'Submit Inquiry'}
      </Button>
    </form>
  )
}

export function ContactForm() {
  return <DemoForm fields={contactFields} />
}
export function ApplicationForm({ job }) {
  return (
    <DemoForm
      job={job}
      fields={applicationFields.map((field) =>
        field.type === 'textarea' ? { ...field, placeholder: job.prompt } : field,
      )}
    />
  )
}
