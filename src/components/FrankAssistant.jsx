import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { FrankAnimated } from './Frank'
import { actionIcons } from './frankIcons'
import { Img, usePresence, useToast } from './ui'
import { usePersistentState } from '../lib/usePersistentState'
import { asset } from '../lib/assets'

const FrankContext = createContext(null)
const noop = () => {}
export const useFrank = () => useContext(FrankContext) || { panelOpen: false, chatOpen: false, openPanel: noop, openChat: noop }

// Opening conversation from the Figma Frank chat frame
const seedChat = () => [
  { id: 'q1', from: 'me', text: 'Can you remind me what the RDL exercise is?' },
  { id: 'a1', from: 'frank', text: 'Sure! RDL stands for Romanian Deadlift.\nIt’s an exercise that mainly targets your hamstrings, glutes, and lower back.' },
  { id: 'q2', from: 'me', text: 'I don’t really remember how to do it.' },
  {
    id: 'a2',
    from: 'frank',
    video: { thumb: 'video-1.webp', url: 'https://www.youtube.com/results?search_query=romanian+deadlift+beginner' },
    text: 'No problem!  Take a look at the short video for a quick refresher 👆',
  },
]

// Simple keyword replies for the prototype
const replies = [
  [/protein|breakfast|eat|meal|food|recipe/i, 'Aim for some protein at every meal, around a palm-sized portion. Eggs, Greek yoghurt, lentils and chicken are easy wins. Want me to suggest a recipe from your Library?'],
  [/weigh|scale|kg|weight/i, 'Weighing yourself once a week, same day and time, gives the clearest picture. Small ups and downs are normal, so look at the trend over a few weeks.'],
  [/inject|dose|pen|needle/i, 'For anything about your injections or dose, your care team is the best place to ask. You can message them from Clinic, and the injection guide is in your Library.'],
  [/sick|nause|tired|dizzy/i, 'Sorry you’re feeling like that. Smaller meals, sipping water and avoiding fatty food can help. If it’s strong or doesn’t ease, please contact your care team.'],
  [/walk|run|exercise|workout|step|gym/i, 'Great question! Short, regular sessions beat long rare ones. Try a 10–20 minute walk after a meal, and the Adapted physical activity videos in your Library.'],
  [/sleep|stress|tired/i, 'Sleep and stress both affect appetite. A regular bedtime and a few minutes of slow breathing in the evening can really help.'],
]
const fallback = 'Good question! I’m still learning in this prototype, but your coach and care team can help with anything specific. Is there something from your plan I can explain?'
const replyTo = (text) => replies.find(([re]) => re.test(text))?.[1] || fallback

// Actions in the Figma Frank action sheet, in grid order
const actions = [
  { id: 'logWeight', label: 'Log weight' },
  { id: 'snapMeal', label: 'Snap a meal' },
  { id: 'logActivity', label: 'Log activity' },
  { id: 'bookDoctor', label: 'Book a doctor', to: '/clinic' },
  { id: 'frank', label: 'Ask Frank' },
  { id: 'messageCare', label: 'Message care team', to: '/squad/chat' },
  { id: 'generateRecipe', label: 'Generate a recipe', to: '/library' },
  { id: 'howIFeel', label: 'How I feel' },
  { id: 'logInjection', label: 'Log injection' },
]

function ActionIcon({ id }) {
  const icon = actionIcons[id]
  return <svg width="64" height="64" viewBox={icon.box} fill="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon.svg }} />
}

// Frosted pop-up with quick actions
function FrankPanel({ open, under, onClose, onAction }) {
  const [shown, closing] = usePresence(open)

  // Skip the fade-in when this appearance starts underneath a dragged chat
  const [still, setStill] = useState(under)
  const [wasShown, setWasShown] = useState(Boolean(shown))
  if (Boolean(shown) !== wasShown) {
    setWasShown(Boolean(shown))
    if (shown) setStill(under)
  }
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!shown) return null
  return createPortal(
    <div className={`frank-panel ${under ? 'frank-panel-under' : ''} ${still ? 'frank-panel-still' : ''} ${closing ? 'closing' : ''}`}>
      <div className="frank-frost" onClick={onClose} />
      <div className="frank-sheet" role="dialog" aria-modal="true" aria-label="Frank, your assistant">
        {actions.map((a) => (
          <button key={a.id} type="button" className="frank-action" onClick={() => onAction(a)}>
            {a.id === 'frank' ? (
              <span className="frank-action-tile">
                <FrankAnimated set="front" start={4} viewBox="-12.27 -29.54 154.1 154.1" width={76} height={76} />
              </span>
            ) : (
              <span className="frank-action-btn">
                <ActionIcon id={a.id} />
              </span>
            )}
            <span className="frank-action-label">{a.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="frank-close" onClick={onClose} aria-label="Close">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 5l10 10M15 5 5 15" stroke="#181415" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>,
    document.body,
  )
}

// Frank's sign-off under his latest answer
function FrankSign({ typing }) {
  return (
    <div className="frank-sign">
      <span className="frank-sign-art">
        <FrankAnimated set="front" viewBox="0 0 127.76 95" width={63} height={46.85} />
      </span>
      <span className="frank-sign-text">
        <b>Frank</b>
        {typing ? (
          <span className="typing" aria-label="Frank is typing">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <span>Your personal AI assistant</span>
        )}
      </span>
    </div>
  )
}

// Full-screen chat with Frank
function FrankChat({ open, rise, onPeek, onClose }) {
  const [shown, closing] = usePresence(open)
  const toast = useToast()
  const [messages, setMessages] = usePersistentState('frank-chat', seedChat)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const scroller = useRef(null)
  const timers = useRef([])
  const sheet = useRef(null)
  const drag = useRef(null)
  const [settled, setSettled] = useState(false)
  const [dragged, setDragged] = useState(false)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Fresh opening: wait for the open animation again before allowing drags
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setSettled(false)
      setDragged(false)
    }
  }

  // Drag the top bar down to close; a short drag springs back
  const onDragStart = (e) => {
    if (!settled || closing || e.target.closest('button')) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Pointer already released: the drag still works without capture
    }
    drag.current = { start: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0, dy: 0 }
    sheet.current.style.transition = 'none'
    onPeek?.(true)
  }
  const onDragMove = (e) => {
    const d = drag.current
    if (!d) return
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.v = (e.clientY - d.lastY) / dt
    d.lastY = e.clientY
    d.lastT = e.timeStamp
    d.dy = Math.max(0, e.clientY - d.start)
    sheet.current.style.transform = `translate(-50%, ${d.dy}px)`
  }
  const onDragEnd = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const el = sheet.current
    if (d.dy > 120 || (d.v > 0.5 && d.dy > 16)) {
      el.style.transition = ''
      setDragged(true)
      onClose()
      return
    }
    el.style.transition = 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)'
    el.style.transform = ''
    onPeek?.(false)
  }

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, typing, shown])

  const send = (e) => {
    e?.preventDefault()
    const value = text.trim()
    if (!value) return
    setMessages((m) => [...m, { id: `${Date.now()}`, from: 'me', text: value }])
    setText('')
    timers.current.push(setTimeout(() => setTyping(true), 500))
    timers.current.push(
      setTimeout(() => {
        setTyping(false)
        setMessages((m) => [...m, { id: `${Date.now()}f`, from: 'frank', text: replyTo(value) }])
      }, 1800),
    )
  }

  const newChat = () => {
    setMessages([{ id: `${Date.now()}`, from: 'frank', text: 'Hi! I’m Frank, your personal assistant. Ask me anything about your plan, food, activity or treatment.' }])
    setTyping(false)
  }

  if (!shown) return null
  const lastFrank = messages.map((m) => m.from).lastIndexOf('frank')

  return createPortal(
    <section
      ref={sheet}
      className={`frank-chat ${rise ? 'frank-chat-rise' : ''} ${settled ? 'frank-chat-settled' : ''} ${dragged ? 'frank-chat-dragged' : ''} ${closing ? 'closing' : ''}`}
      onAnimationEnd={(e) => e.target === sheet.current && !closing && setSettled(true)}
      aria-label="Chat with Frank"
    >
      <header className="frank-chat-head" onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd}>
        <span className="frank-chat-tools">
          <button type="button" onClick={() => toast('Chat history is coming soon')} aria-label="Previous chats">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3.5 5.5h13M3.5 10h9M3.5 14.5h5" stroke="#181415" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <button type="button" onClick={newChat} aria-label="New chat">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M9.5 3.5H6a2.5 2.5 0 0 0-2.5 2.5v8A2.5 2.5 0 0 0 6 16.5h8a2.5 2.5 0 0 0 2.5-2.5v-3.5" stroke="#181415" strokeWidth="1.6" strokeLinecap="round" />
              <path d="m8 12 .5-2.6 6.3-6.3a1.4 1.4 0 0 1 2 2l-6.3 6.3L8 12Z" stroke="#181415" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </button>
        </span>
        <button type="button" className="frank-chat-close" onClick={onClose} aria-label="Close chat">
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" stroke="#181415" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="frank-chat-log" ref={scroller}>
        {messages.map((m, i) =>
          m.from === 'me' ? (
            <p key={m.id} className="frank-q">
              {m.text}
            </p>
          ) : (
            <div key={m.id} className="frank-a">
              {m.video && (
                <a className="frank-video" href={m.video.url} target="_blank" rel="noopener noreferrer" aria-label="Watch the video">
                  <img src={asset(m.video.thumb)} alt="" />
                  <img className="frank-video-play" src={asset('play-circle.svg')} alt="" />
                </a>
              )}
              <p>{m.text}</p>
              {i === lastFrank && !typing && <FrankSign />}
            </div>
          ),
        )}
        {typing && <FrankSign typing />}
      </div>

      <form className="composer frank-composer" onSubmit={send}>
        <div className="composer-field">
          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) send(e)
            }}
            placeholder="Message"
            aria-label="Message Frank"
            enterKeyHint="send"
          />
          {!text && (
            <button type="button" className="composer-icon" onClick={() => toast('Voice messages to Frank are coming soon')} aria-label="Record a voice message">
              <Img name="mic.svg" size={16} />
            </button>
          )}
          <button type="button" className="composer-icon" onClick={() => toast('Sharing with Frank is coming soon')} aria-label="Add a photo or file">
            <Img name="plus-circle.svg" size={24} />
          </button>
        </div>
        {text.trim() && (
          <button type="submit" className="send-btn" aria-label="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.1 15 12 3.4 13.9Z" fill="currentColor" />
            </svg>
          </button>
        )}
      </form>
    </section>,
    document.body,
  )
}

// Shared state for Frank's panel and chat
export function FrankProvider({ children }) {
  const [panelOpen, setPanelOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatRise, setChatRise] = useState(false)
  const [chatFromPanel, setChatFromPanel] = useState(false)
  const [panelUnder, setPanelUnder] = useState(false)
  const underTimer = useRef(0)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const toast = useToast()

  useEffect(() => {
    setPanelOpen(false)
    setChatOpen(false)
  }, [pathname])

  // Stop the page behind Frank from scrolling while his panel or chat is open
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('scroll-locked', panelOpen || chatOpen)
    return () => root.classList.remove('scroll-locked')
  }, [panelOpen, chatOpen])

  // Ignore taps on Frank just after the panel closes, since the close button sits on top of him
  const closedAt = useRef(0)
  const openPanel = useCallback(() => {
    if (Date.now() - closedAt.current < 700) return
    setPanelOpen(true)
  }, [])
  const closePanel = useCallback(() => {
    closedAt.current = Date.now()
    setPanelOpen(false)
  }, [])
  // Open the chat; { rise: true } slides it up from the bottom, { fromPanel: true } returns to the panel on close
  const openChat = useCallback((options) => {
    setPanelOpen(false)
    setChatRise(Boolean(options?.rise))
    setChatFromPanel(Boolean(options?.fromPanel))
    setChatOpen(true)
  }, [])
  const closeChat = useCallback(() => {
    setChatOpen(false)
    if (!chatFromPanel) return
    setPanelOpen(true)
    clearTimeout(underTimer.current)
    underTimer.current = setTimeout(() => setPanelUnder(false), 300)
  }, [chatFromPanel])

  // Dragging a chat opened from the panel shows the panel underneath it; it stays below until it has faded out
  const peekPanel = useCallback((on) => {
    clearTimeout(underTimer.current)
    setPanelOpen(on)
    if (on) setPanelUnder(true)
    else underTimer.current = setTimeout(() => setPanelUnder(false), 300)
  }, [])
  useEffect(() => () => clearTimeout(underTimer.current), [])

  const onAction = (a) => {
    if (a.id === 'frank') return openChat({ fromPanel: true })
    setPanelOpen(false)
    if (a.to) return navigate(a.to)
    toast(`${a.label} is coming soon`)
  }

  return (
    <FrankContext.Provider value={{ panelOpen, chatOpen, openPanel, openChat }}>
      {children}
      <FrankChat open={chatOpen} rise={chatRise} onPeek={chatFromPanel ? peekPanel : undefined} onClose={closeChat} />
      <FrankPanel open={panelOpen} under={panelUnder} onClose={closePanel} onAction={onAction} />
    </FrankContext.Provider>
  )
}
