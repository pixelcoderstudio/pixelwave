import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const LocalData = createContext(null)
const prefix = 'pixelwave:v1:'
const collections = [
  'inquiries',
  'applications',
  'messages',
  'subscriptions',
  'palettes',
  'compositions',
  'shortlist',
]

function read(key) {
  try {
    const records = JSON.parse(localStorage.getItem(prefix + key))
    return Array.isArray(records) ? records.filter((record) => record?.id) : []
  } catch {
    return []
  }
}

function readAll() {
  return Object.fromEntries(collections.map((name) => [name, read(name)]))
}

export function LocalDataProvider({ children }) {
  const [data, setData] = useState(readAll)
  const [error, setError] = useState(false)

  useEffect(() => {
    const sync = (e) => {
      if (!e.key || e.key.startsWith(prefix)) setData(readAll())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Only acknowledge a save after the browser has accepted the write.
  const update = useCallback((key, change) => {
    const next = change(read(key))
    try {
      localStorage.setItem(prefix + key, JSON.stringify(next))
    } catch {
      setError(true)
      return false
    }
    setError(false)
    setData((old) => ({ ...old, [key]: next }))
    return true
  }, [])

  return (
    <LocalData.Provider value={{ data, update }}>
      {children}
      {error && (
        <div className="storage-alert" role="alert">
          Could not save to this device. Allow browser storage or free some space, then try again.{' '}
          <button onClick={() => setError(false)}>Dismiss</button>
        </div>
      )}
    </LocalData.Provider>
  )
}

export function useCollection(key) {
  const { data, update } = useContext(LocalData)
  return {
    records: data[key],
    add: (fields) =>
      update(key, (old) => [
        {
          ...fields,
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          created: new Date().toISOString(),
        },
        ...old,
      ]),
    remove: (id) => update(key, (old) => old.filter((item) => item.id !== id)),
  }
}
