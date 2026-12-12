import { flushSync } from 'react-dom'

// Swap screens with a cross-fade: 'in' rises into the programme, 'out' falls back to the switcher
export function swapScreens(navigate, to, direction) {
  if (!document.startViewTransition) {
    navigate(to)
    return
  }
  const root = document.documentElement
  root.dataset.swap = direction
  const t = document.startViewTransition(() => flushSync(() => navigate(to)))
  t.finished.finally(() => delete root.dataset.swap)
}
