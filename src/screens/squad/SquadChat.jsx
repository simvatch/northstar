import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Avatar, Img, Sheet, useToast } from '../../components/ui'
import { useSquad } from '../../data/SquadContext'
import { ME, members } from '../../data/squad'
import { dayKey, dayLabel, duration, timeLabel } from '../../lib/dates'
import { AudioPlayer, FileTypeTile, Lightbox, PlayBadge, useOpenItem } from './media'

// Read / delivered ticks for my messages
function Ticks({ status }) {
  if (!status) return null
  const read = status === 'read'
  return (
    <svg className={`ticks ${read ? 'ticks-read' : ''}`} width="16" height="10" viewBox="0 0 16 10" aria-label={status}>
      <path d="M1 5.5 3.8 8.3 9.5 1.7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {status !== 'sent' && <path d="M6.6 8.3 7 8.7 14.5 1.7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

// Attachment inside a bubble
function Attachment({ item, mine, onOpen }) {
  if (item.kind === 'photo') {
    return (
      <button type="button" className="att-photo" onClick={() => onOpen(item)}>
        <img src={item.src} alt={item.name} />
      </button>
    )
  }
  if (item.kind === 'video') {
    return (
      <button type="button" className="att-video" onClick={() => onOpen(item)}>
        {item.thumb ? <img src={item.thumb} alt="" /> : <span className="att-video-blank" />}
        <PlayBadge size={36} />
        <span className="att-caption">{item.name}</span>
      </button>
    )
  }
  if (item.kind === 'audio') return <AudioPlayer item={item} dark={mine} />
  return (
    <button type="button" className={`att-file ${mine ? 'att-file-mine' : ''}`} onClick={() => onOpen(item)}>
      <FileTypeTile item={item} />
      <span className="att-file-text">
        <span className="att-file-name">{item.name}</span>
        <span className="att-file-meta">{item.kind === 'link' ? item.domain : item.size}</span>
      </span>
    </button>
  )
}

// One chat bubble
function Bubble({ message, showName, showAvatar, onOpen }) {
  const mine = message.from === ME
  const member = members[message.from]
  return (
    <div className={`msg-row ${mine ? 'msg-row-mine' : ''}`}>
      {!mine && <span className="msg-avatar">{showAvatar && <Avatar id={message.from} size={32} />}</span>}
      <div className={`bubble ${mine ? 'bubble-mine' : ''} ${showAvatar ? 'bubble-tail' : ''}`}>
        {!mine && showName && (
          <span className="bubble-name" style={{ color: member.nameColour }}>
            {member.name}
          </span>
        )}
        {message.attachment && <Attachment item={message.attachment} mine={mine} onOpen={onOpen} />}
        {message.text && <p className="bubble-text">{message.text}</p>}
        <span className="bubble-meta">
          {timeLabel(message.at)}
          {mine && <Ticks status={message.status} />}
        </span>
      </div>
    </div>
  )
}

// Typing indicator
function Typing({ from }) {
  return (
    <div className="msg-row">
      <span className="msg-avatar">
        <Avatar id={from} size={32} />
      </span>
      <div className="bubble bubble-tail typing" aria-label={`${members[from].name} is typing`}>
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}

// Read a file into a data URL
const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })

const formatSize = (bytes) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`)

// Attach sheet: photo/video, document or link
function AttachSheet({ open, onClose, onAttach }) {
  const toast = useToast()
  const media = useRef(null)
  const doc = useRef(null)
  const [linkMode, setLinkMode] = useState(false)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')

  const close = () => {
    setLinkMode(false)
    setUrl('')
    setTitle('')
    onClose()
  }

  const pickMedia = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type.startsWith('video/')) {
      onAttach({ kind: 'video', name: file.name, src: URL.createObjectURL(file), size: formatSize(file.size) })
    } else {
      onAttach({ kind: 'photo', name: file.name, src: await readAsDataUrl(file) })
    }
    close()
  }

  const pickDoc = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const ext = file.name.includes('.') ? file.name.split('.').pop().toUpperCase().slice(0, 4) : 'FILE'
    onAttach({ kind: 'document', ext, name: file.name, size: formatSize(file.size), src: URL.createObjectURL(file) })
    close()
  }

  const shareLink = (e) => {
    e.preventDefault()
    let href = url.trim()
    if (!/^https?:\/\//i.test(href)) href = `https://${href}`
    let parsed
    try {
      parsed = new URL(href)
    } catch {
      toast('That doesn’t look like a valid link')
      return
    }
    const domain = parsed.hostname.replace(/^www\./, '')
    const isVideo = /youtube\.com|youtu\.be|vimeo\.com/.test(domain)
    onAttach({ kind: isVideo ? 'video' : 'link', name: title.trim() || domain, url: parsed.href, domain })
    close()
  }

  return (
    <Sheet open={open} onClose={close} title={linkMode ? 'Share a link' : 'Share with the squad'}>
      {linkMode ? (
        <form className="link-form" onSubmit={shareLink}>
          <input className="text-input" type="url" inputMode="url" placeholder="Paste a link" value={url} onChange={(e) => setUrl(e.target.value)} autoFocus required />
          <input className="text-input" type="text" placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <button type="submit" className="pill-btn pill-dark">
            Share link
          </button>
        </form>
      ) : (
        <div className="attach-grid">
          <button type="button" className="attach-option" onClick={() => media.current.click()}>
            <span className="attach-icon" style={{ background: '#cceddb' }}>🖼️</span>
            Photo or video
          </button>
          <button type="button" className="attach-option" onClick={() => doc.current.click()}>
            <span className="attach-icon" style={{ background: '#ffcfd2' }}>📄</span>
            Document
          </button>
          <button type="button" className="attach-option" onClick={() => setLinkMode(true)}>
            <span className="attach-icon" style={{ background: '#d9ecff' }}>🔗</span>
            Link
          </button>
          <input ref={media} type="file" accept="image/*,video/*" hidden onChange={pickMedia} />
          <input ref={doc} type="file" accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,application/*" hidden onChange={pickDoc} />
        </div>
      )}
    </Sheet>
  )
}

// Voice recording with MediaRecorder
function useRecorder(onDone) {
  const toast = useToast()
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const rec = useRef(null)
  const cancelled = useRef(false)

  useEffect(() => {
    if (!recording) return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [recording])

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast('Voice notes aren’t supported in this browser')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks = []
      const r = new MediaRecorder(stream)
      const startedAt = Date.now()
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        if (cancelled.current) return
        const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' })
        const src = await readAsDataUrl(blob)
        onDone({ kind: 'audio', name: 'Voice note', src, seconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)) })
      }
      cancelled.current = false
      rec.current = r
      r.start()
      setSeconds(0)
      setRecording(true)
    } catch {
      toast('Microphone access is needed to record a voice note')
    }
  }

  const stop = (send) => {
    cancelled.current = !send
    rec.current?.stop()
    setRecording(false)
  }

  return { recording, seconds, start, stop }
}

const threadsMeta = {
  squad: { label: 'Squad chat' },
  coach: { label: 'Coach chat' },
}

export default function SquadChat() {
  const { threads, typing, unread, send, markRead } = useSquad()
  const toast = useToast()
  const [thread, setThread] = useState('squad')
  const [text, setText] = useState('')
  const [attachOpen, setAttachOpen] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [joined, setJoined] = useState(false)
  const scroller = useRef(null)
  const input = useRef(null)
  const openItem = useOpenItem(setViewing)
  const recorder = useRecorder((attachment) => send(thread, { attachment }))

  const messages = threads[thread]
  const typingFrom = typing[thread]

  useEffect(() => {
    markRead(thread)
  }, [thread, messages.length, markRead])

  // Keep the newest message in view, including after images load
  const pinned = useRef(true)
  useLayoutEffect(() => {
    pinned.current = true
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [thread, messages.length, typingFrom])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const onScroll = () => {
      pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
    }
    const observer = new ResizeObserver(() => {
      if (pinned.current) el.scrollTop = el.scrollHeight
    })
    el.addEventListener('scroll', onScroll, { passive: true })
    observer.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [thread])

  // Grow the textarea with its content
  useLayoutEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 110)}px`
  }, [text])

  const submit = (e) => {
    e?.preventDefault()
    const value = text.trim()
    if (!value) return
    send(thread, { text: value })
    setText('')
    input.current?.focus()
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
  }

  return (
    <section className="chat">
      <div className="chat-card">
        <div className="chat-tabs" role="tablist" style={{ '--index': thread === 'squad' ? 0 : 1 }}>
          <span className="chat-underline" aria-hidden="true" />
          {Object.entries(threadsMeta).map(([id, meta]) => (
            <button key={id} type="button" role="tab" aria-selected={thread === id} className={`chat-tab ${thread === id ? 'chat-tab-active' : ''}`} onClick={() => setThread(id)}>
              {id === 'squad' ? (
                <span className="stacked-avatars">
                  <Img name="av-squad1.png" size={20} />
                  <Img name="av-squad2.png" size={20} />
                  <Img name="av-squad3.png" size={20} />
                </span>
              ) : (
                <Img name="av-coach.png" size={20} className="round" />
              )}
              {meta.label}
              {unread[id] > 0 && thread !== id && <span className="chat-unread">{unread[id]}</span>}
            </button>
          ))}
        </div>
        <div className="pinned">
          <div className="pinned-text">
            <span className="pinned-label">
              <Img name="pushpin.svg" size={16} />
              Pinned message
            </span>
            <span className="pinned-body">{thread === 'squad' ? '📅 Next squad check-in: 21 May, 6:00 PM' : '📅 1:1 check-in with Coach Anna: Fri, 10:30 AM'}</span>
          </div>
          <button
            type="button"
            className={`pill-btn ${joined ? 'pill-outline' : 'pill-dark'} pinned-btn`}
            onClick={() => {
              setJoined((j) => !j)
              toast(joined ? 'You’ve left the check-in' : 'You’re in! We’ll remind you beforehand')
            }}
          >
            {joined ? 'Joined ✓' : 'Join now'}
          </button>
        </div>
      </div>

      <div className="messages" ref={scroller} key={thread}>
        <div className="messages-inner" aria-live="polite">
        {messages.map((m, i) => {
          const prev = messages[i - 1]
          const next = messages[i + 1]
          const newDay = !prev || dayKey(prev.at) !== dayKey(m.at)
          const sameAsPrev = prev && !newDay && prev.from === m.from
          const sameAsNext = next && next.from === m.from && dayKey(next.at) === dayKey(m.at)
          return (
            <Fragment key={m.id}>
              {newDay && <div className="day-pill">{dayLabel(m.at)}</div>}
              <Bubble message={m} showName={thread === 'squad' && !sameAsPrev} showAvatar={!sameAsNext} onOpen={openItem} />
            </Fragment>
          )
        })}
        {typingFrom && <Typing from={typingFrom} />}
        </div>
      </div>

      <form className="composer" onSubmit={submit}>
        {recorder.recording ? (
          <div className="composer-field recording">
            <button type="button" className="rec-cancel" onClick={() => recorder.stop(false)} aria-label="Cancel recording">
              ×
            </button>
            <span className="rec-dot" />
            <span className="rec-time">Recording {duration(recorder.seconds)}</span>
          </div>
        ) : (
          <div className="composer-field">
            <textarea
              ref={input}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Message"
              aria-label={`Message ${threadsMeta[thread].label}`}
              enterKeyHint="send"
            />
            {!text && (
              <button type="button" className="composer-icon" onClick={recorder.start} aria-label="Record a voice note">
                <Img name="mic.svg" size={16} />
              </button>
            )}
            <button type="button" className="composer-icon" onClick={() => setAttachOpen(true)} aria-label="Share a photo, file or link">
              <Img name="plus-circle.svg" size={24} />
            </button>
          </div>
        )}
        {(text.trim() || recorder.recording) && (
          <button
            type={recorder.recording ? 'button' : 'submit'}
            className="send-btn"
            aria-label={recorder.recording ? 'Send voice note' : 'Send message'}
            onClick={recorder.recording ? () => recorder.stop(true) : undefined}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.1 15 12 3.4 13.9Z" fill="currentColor" />
            </svg>
          </button>
        )}
      </form>

      <AttachSheet open={attachOpen} onClose={() => setAttachOpen(false)} onAttach={(attachment) => send(thread, { attachment })} />
      <Lightbox item={viewing} onClose={() => setViewing(null)} />
    </section>
  )
}
