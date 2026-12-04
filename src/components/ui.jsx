import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { asset } from '../lib/assets'
import { members } from '../data/squad'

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
export function Sheet({ open, onClose, title, children }) {
  const [shown, closing] = usePresence(open)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!shown) return null
  return createPortal(
    <div className={`sheet-backdrop ${closing ? 'closing' : ''}`} onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        {title && <h2 className="sheet-title">{title}</h2>}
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
