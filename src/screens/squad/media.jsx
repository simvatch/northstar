import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Img, usePresence, useToast } from '../../components/ui'
import { duration } from '../../lib/dates'

// Coloured tile showing the file type
export function FileTypeTile({ item }) {
  if (item.kind === 'link') {
    return (
      <span className="file-tile file-tile-blue">
        <Img name="link-big.svg" size={34} />
      </span>
    )
  }
  const ext = item.ext || item.name.split('.').pop().toUpperCase().slice(0, 4)
  const tone = ext === 'PDF' ? 'red' : 'blue'
  return <span className={`file-tile file-tile-${tone}`}>{ext}</span>
}

// Pseudo-random waveform heights from the item id
function useWaveform(seed, bars = 28) {
  return useMemo(() => {
    let h = 0
    for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0
    return Array.from({ length: bars }, () => {
      h = (h * 1103515245 + 12345) >>> 0
      return 25 + (h % 75)
    })
  }, [seed, bars])
}

// Voice note player
export function AudioPlayer({ item, dark = false }) {
  const toast = useToast()
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const wave = useWaveform(item.id)

  useEffect(() => () => audio.current?.pause(), [])

  const toggle = () => {
    if (!item.src) {
      toast('Voice note preview isn’t available in this prototype')
      return
    }
    if (!audio.current) {
      audio.current = new Audio(item.src)
      audio.current.ontimeupdate = () => {
        const a = audio.current
        const total = isFinite(a.duration) ? a.duration : item.seconds
        setProgress(total ? a.currentTime / total : 0)
      }
      audio.current.onended = () => {
        setPlaying(false)
        setProgress(0)
      }
    }
    if (playing) {
      audio.current.pause()
      setPlaying(false)
    } else {
      audio.current.play().then(() => setPlaying(true)).catch(() => toast('Couldn’t play this voice note'))
    }
  }

  return (
    <div className={`audio ${dark ? 'audio-dark' : ''}`}>
      <button type="button" className="audio-btn" onClick={toggle} aria-label={playing ? 'Pause voice note' : 'Play voice note'}>
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" />
            <rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3 1.5v11a.5.5 0 0 0 .76.43l9-5.5a.5.5 0 0 0 0-.86l-9-5.5A.5.5 0 0 0 3 1.5Z" fill="currentColor" />
          </svg>
        )}
      </button>
      <div className="audio-wave" aria-hidden="true">
        {wave.map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} className={i / wave.length < progress ? 'played' : ''} />
        ))}
      </div>
      <span className="audio-time">{duration(item.seconds)}</span>
    </div>
  )
}

// Full-screen photo or video viewer
export function Lightbox({ item: current, onClose }) {
  const [item, closing] = usePresence(current)
  useEffect(() => {
    if (!current) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, onClose])

  if (!item) return null
  return createPortal(
    <div className={`lightbox ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={item.name} onClick={onClose}>
      <button type="button" className="lightbox-close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <div className="lightbox-media" onClick={(e) => e.stopPropagation()}>
        {item.kind === 'video' ? <video src={item.src} controls autoPlay playsInline /> : <img src={item.src} alt={item.name} />}
      </div>
    </div>,
    document.body,
  )
}

// Open a shared item in the right way for its type
export function useOpenItem(setViewing) {
  const toast = useToast()
  return useCallback(
    (item) => {
      if (item.kind === 'photo' || (item.kind === 'video' && item.src)) return setViewing(item)
      if (item.url) return window.open(item.url, '_blank', 'noopener')
      if (item.src) return window.open(item.src, '_blank', 'noopener')
      toast(`Opening ${item.name}…`)
    },
    [setViewing, toast],
  )
}

export function PlayBadge({ size = 40 }) {
  return (
    <span className="play-badge" style={{ width: size, height: size }}>
      <svg width={size * 0.35} height={size * 0.35} viewBox="0 0 14 14" aria-hidden="true">
        <path d="M3 1.5v11a.5.5 0 0 0 .76.43l9-5.5a.5.5 0 0 0 0-.86l-9-5.5A.5.5 0 0 0 3 1.5Z" fill="currentColor" />
      </svg>
    </span>
  )
}
