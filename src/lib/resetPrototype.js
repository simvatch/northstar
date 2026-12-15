import { clearSaved } from './usePersistentState'

// Wipe saved state and media, then restart on the programme switcher
export function resetPrototype() {
  clearSaved()
  const restart = () => {
    location.hash = '#/programmes'
    location.reload()
  }
  try {
    const req = indexedDB.deleteDatabase('northstar-media')
    req.onsuccess = restart
    req.onerror = restart
    req.onblocked = restart
  } catch {
    restart()
  }
}
