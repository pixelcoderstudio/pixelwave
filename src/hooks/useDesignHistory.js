import { useEffect, useReducer, useRef } from 'react'

const limit = 50

function historyReducer(state, action) {
  const { past, design, future } = state
  switch (action.type) {
    case 'undo':
      return past.length
        ? { past: past.slice(0, -1), design: past.at(-1), future: [design, ...future] }
        : state
    case 'redo':
      return future.length ? { past: [...past, design], design: future[0], future: future.slice(1) } : state
    case 'change': {
      const next = typeof action.value === 'function' ? action.value(design) : action.value
      if (next === design) return state
      const sameGesture = action.gesture && action.gesture === state.gesture
      return {
        design: next,
        past: sameGesture ? past : [...past, design].slice(-limit),
        future: [],
        gesture: action.gesture,
      }
    }
    default:
      return state
  }
}

export function useDesignHistory(initial, enabled) {
  const [{ past, design, future }, dispatch] = useReducer(historyReducer, {
    past: [],
    design: initial,
    future: [],
  })
  const current = useRef(null)
  const typing = useRef({})

  useEffect(() => {
    if (!enabled) return
    const release = () => {
      current.current = null
    }
    function shortcut(event) {
      if (!event.ctrlKey && !event.metaKey) return
      if (event.target.matches('textarea, input:not([type=range]), [contenteditable]')) return
      const key = event.key.toLowerCase()
      if (key !== 'z' && key !== 'y') return
      event.preventDefault()
      dispatch({ type: key === 'y' || event.shiftKey ? 'redo' : 'undo' })
    }
    window.addEventListener('keydown', shortcut)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [enabled])

  function change(value) {
    let gesture = current.current
    const input = document.activeElement
    if (input.matches('textarea, input[type=color]')) {
      const now = performance.now()
      const session = typing.current
      if (input !== session.input || now - session.time > 600) typing.current = { input, id: Symbol() }
      typing.current.time = now
      gesture = typing.current.id
    }
    dispatch({ type: 'change', value, gesture })
  }
  return {
    design,
    change,
    // A single drag may produce hundreds of state updates but only one undo step.
    startGesture: () => {
      current.current = Symbol()
    },
    undo: past.length ? () => dispatch({ type: 'undo' }) : null,
    redo: future.length ? () => dispatch({ type: 'redo' }) : null,
  }
}
