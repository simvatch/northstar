import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { asset } from '../lib/assets'
import { members } from '../data/squad'
import { squirclePath } from '../lib/squircle'
import { DRAG_SPRING, useDragToClose } from '../lib/useDragToClose'

// Tintable icon drawn from an SVG asset
export function MaskIcon({ name, size = 20, className = '' }) {
  const url = asset(name)
  return (
    <span
      className={`mask-icon ${className}`}
      style={{ width: size, height: size, WebkitMaskImage: `url("${url}")`, maskImage: `url("${url}")` }}
      aria-hidden="true"
    />
  )
}

// Plain image icon at its design size
export function Img({ name, size, className = '', alt = '' }) {
  return <img src={asset(name)} width={size} height={size} className={className} alt={alt} draggable="false" />
}

// Box with Figma smoothed (iOS-style) corners and an optional inside stroke
export function Squircle({ as: Tag = 'div', radius, smoothing = 0.6, stroke, strokeWidth = 1, className = '', style, children, ...rest }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize((prev) => (prev && prev.w === el.offsetWidth && prev.h === el.offsetHeight ? prev : { w: el.offsetWidth, h: el.offsetHeight }))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const d = size ? squirclePath(size.w, size.h, radius, smoothing) : ''
  const shape = d ? { clipPath: `path('${d}')`, WebkitClipPath: `path('${d}')`, borderRadius: 0 } : { borderRadius: radius }

  return (
    <Tag ref={ref} className={`squircle ${className}`} style={{ ...style, ...shape }} {...rest}>
      {children}
      {stroke && d && (
        <svg className="squircle-stroke" width={size.w} height={size.h} aria-hidden="true">
          <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth * 2} />
        </svg>
      )}
    </Tag>
  )
}

// Member avatar: photo or initials
export function Avatar({ id, size = 32, board = false }) {
  const m = members[id]
  const src = board ? m.boardAvatar || m.avatar : m.avatar
  if (src) return <img className="avatar" src={src} width={size} height={size} alt="" />
  return (
    <span className="avatar avatar-initials" style={{ width: size, height: size, background: m.colour, fontSize: size * 0.35 }}>
      {m.initials}
    </span>
  )
}

// Keep a closing pop-up on screen until its exit animation ends
export function usePresence(value, ms = 300) {
  const [shown, setShown] = useState(value)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    if (value) {
      setShown(value)
      setClosing(false)
      return
    }
    setClosing(true)
    const t = setTimeout(() => {
      setShown(null)
      setClosing(false)
    }, ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return [shown, closing]
}

// Bottom sheet
export function Sheet({ open, onClose, title, label, className = '', children }) {
  const [shown, closing] = usePresence(open)
  const backdrop = useRef(null)
  const [settled, setSettled] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setSettled(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Backdrop fades with the drag and returns if the sheet springs back
  const { ref: panel, handlers: grab } = useDragToClose({
    enabled: settled && !closing,
    onClose,
    onDrag: (dy) => {
      backdrop.current.style.transition = 'none'
      backdrop.current.style.opacity = String(1 - Math.min(dy / panel.current.offsetHeight, 1))
    },
    onCancel: () => {
      backdrop.current.style.transition = `opacity 300ms ${DRAG_SPRING}`
      backdrop.current.style.opacity = ''
    },
  })

  if (!shown) return null
  return createPortal(
    <div ref={backdrop} className={`sheet-backdrop ${closing ? 'closing' : ''}`} onClick={onClose}>
      <div
        ref={panel}
        className={`sheet ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title || label}
        onClick={(e) => e.stopPropagation()}
        onAnimationEnd={(e) => e.target === panel.current && !closing && setSettled(true)}
      >
        <div className="sheet-grab" {...grab}>
          <div className="sheet-handle" />
          {title && <h2 className="sheet-title">{title}</h2>}
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

// Toast messages
const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef()
  const show = useCallback((text) => {
    clearTimeout(timer.current)
    setToast({ text, key: Date.now() })
    timer.current = setTimeout(() => setToast(null), 2200)
  }, [])
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div className="toast" key={toast.key} role="status">
          {toast.text}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

// Search field
export function SearchField({ value, onChange, placeholder, icon = 'search.svg' }) {
  return (
    <label className="search-field">
      <Img name={icon} size={18} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      {value && (
        <button type="button" className="search-clear" onClick={() => onChange('')} aria-label="Clear search">
          ×
        </button>
      )}
    </label>
  )
}

// Filter chip row
export function Chips({ options, value, onChange }) {
  return (
    <div className="chips" role="tablist">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          className={`chip ${value === o.id ? 'chip-active' : ''}`}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
