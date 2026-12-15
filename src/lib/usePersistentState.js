import { useEffect, useRef, useState } from 'react'

const PREFIX = 'northstar.v2.'

// Pending writes, flushed in one go after a short pause or when the app is hidden
const pending = new Map()
let timer = null

let frozen = false

function flush() {
  clearTimeout(timer)
  timer = null
  if (frozen) return
  for (const [key, value] of pending) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      /* storage full: keep in memory only */
    }
  }
  pending.clear()
}

function schedule(key, value) {
  pending.set(key, value)
  if (!timer) timer = setTimeout(flush, 500)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush())
}

// Drop every saved value and stop further writes until the page reloads
export function clearSaved() {
  frozen = true
  clearTimeout(timer)
  timer = null
  pending.clear()
  Object.keys(localStorage)
    .filter((k) => k.startsWith('northstar.'))
    .forEach((k) => localStorage.removeItem(k))
}

// useState that survives reloads via localStorage
export function usePersistentState(key, initial) {
  const loaded = useRef(false)
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key)
      if (saved) {
        loaded.current = true
        return JSON.parse(saved)
      }
    } catch {
      /* fall through to initial */
    }
    return typeof initial === 'function' ? initial() : initial
  })

  // No need to write back a value that was just read from storage
  useEffect(() => {
    if (loaded.current) {
      loaded.current = false
      return
    }
    schedule(key, value)
  }, [key, value])

  return [value, setValue]
}
