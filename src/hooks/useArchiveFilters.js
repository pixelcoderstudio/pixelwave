import { useEffect, useState } from 'react'
import { useNavigationType, useSearchParams } from 'react-router-dom'

function readOptions(defaults, params) {
  return Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [
      key,
      typeof fallback === 'boolean' ? params.get(key) === '1' : params.get(key) || fallback,
    ]),
  )
}

// Keep typing synchronous while React Router commits the shareable URL in a transition.
export function useArchiveFilters(defaults) {
  const [params, setParams] = useSearchParams()
  const action = useNavigationType()
  const [filters, setFilters] = useState(() => readOptions(defaults, params))
  useEffect(() => {
    if (action !== 'REPLACE') setFilters(readOptions(defaults, params))
  }, [params, action, defaults])
  function write(next) {
    setFilters(next)
    const changed = Object.entries(next).filter(([key, value]) => defaults[key] !== value)
    setParams(
      changed.map(([key, value]) => [key, value === true ? '1' : value]),
      { replace: true, preventScrollReset: true },
    )
  }
  return [filters, (key) => (value) => write({ ...filters, [key]: value }), () => write(defaults)]
}
