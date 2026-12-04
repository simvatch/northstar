import { useEffect, useState } from 'react'

const PREFIX = 'northstar.v2.'

// useState that survives reloads via localStorage
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key)
      if (saved) return JSON.parse(saved)
    } catch {
      /* fall through to initial */
    }
    return typeof initial === 'function' ? initial() : initial
  })

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      /* storage full: keep in memory only */
    }
  }, [key, value])

  return [value, setValue]
}
