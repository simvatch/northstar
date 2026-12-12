import { useEffect, useState } from 'react'

// True once a bar's opening fill has run; after that, changes grow or shrink on their own
export function useSettled(segments) {
  const [wait] = useState(() => 200 + segments * 180 + 700)
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), wait)
    return () => clearTimeout(t)
  }, [wait])
  return settled
}

// Segmented progress bar: fills in one by one when shown, then each segment grows or drains as it changes
export function ProgressSegments({ done, total, items, className = '' }) {
  const segments = items || Array.from({ length: total }, (_, i) => ({ id: i, on: i < done }))
  const settled = useSettled(segments.length)
  const count = segments.filter((s) => s.on).length
  return (
    <span className={`steps-bar ${className}`} role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={segments.length}>
      {segments.map((s, i) => (
        <span key={s.id} className="steps-bar-seg">
          <span className={`steps-bar-fill ${s.on ? 'steps-bar-on' : ''} ${s.on && !settled ? 'bar-fill' : ''}`} style={{ '--fill-index': i }} />
        </span>
      ))}
    </span>
  )
}
