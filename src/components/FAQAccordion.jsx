import { useId, useState } from 'react'
import { Plus } from 'lucide-react'

function Answer({ question, answer, level: Heading }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={`answer ${open ? 'show-answer' : ''}`}>
      <Heading>
        <button
          type="button"
          id={`label-${id}`}
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {question}
          <Plus strokeWidth={1.6} />
        </button>
      </Heading>
      <div id={id} aria-labelledby={`label-${id}`} aria-hidden={!open} className="answer-inner">
        <div>
          <p className="copy muted">{answer}</p>
        </div>
      </div>
    </div>
  )
}

export function FAQAccordion({ items, level = 'h3' }) {
  return (
    <div className="accordion">
      {items.map(([question, answer]) => (
        <Answer key={question} question={question} answer={answer} level={level} />
      ))}
    </div>
  )
}
