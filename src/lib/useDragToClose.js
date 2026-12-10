import { useRef } from 'react'

// Drag a pop-up down by its top to close it: past 120px or a quick flick closes, anything less springs back
export const DRAG_SPRING = 'cubic-bezier(0.32, 0.72, 0, 1)'
export function useDragToClose({ enabled, onClose, transform = (dy) => `translateY(${dy}px)`, onStart, onDrag, onCancel }) {
  const target = useRef(null)
  const drag = useRef(null)

  const onPointerDown = (e) => {
    if (!enabled || !target.current || e.target.closest('button, a, input, textarea, select')) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Pointer already released: the drag still works without capture
    }
    drag.current = { start: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0, dy: 0 }
    target.current.style.transition = 'none'
    onStart?.()
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.v = (e.clientY - d.lastY) / dt
    d.lastY = e.clientY
    d.lastT = e.timeStamp
    d.dy = Math.max(0, e.clientY - d.start)
    target.current.style.transform = transform(d.dy)
    onDrag?.(d.dy)
  }
  const onPointerUp = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const el = target.current
    if (d.dy > 120 || (d.v > 0.5 && d.dy > 16)) {
      el.style.transition = ''
      onClose()
      return
    }
    el.style.transition = `transform 300ms ${DRAG_SPRING}`
    el.style.transform = ''
    onCancel?.()
  }
  return { ref: target, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } }
}
