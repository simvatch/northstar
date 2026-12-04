import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { usePersistentState } from '../lib/usePersistentState'
import { ME, coachReplies, seedCoachMessages, seedFiles, seedPlans, seedSquadMessages, squadReplies } from './squad'

const SquadContext = createContext(null)

// Seeded files always come from the current build, never from saved data
const seeds = seedFiles()
const seedById = Object.fromEntries(seeds.map((f) => [f.id, f]))
const fresh = (item) => (item && seedById[item.id] ? { ...item, ...seedById[item.id] } : item)

const uid = () => Math.random().toString(36).slice(2, 10)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export function SquadProvider({ children }) {
  const [savedThreads, setThreads] = usePersistentState('threads', () => ({ squad: seedSquadMessages(), coach: seedCoachMessages() }))
  const [savedFiles, setFiles] = usePersistentState('files', seedFiles)
  const files = useMemo(() => {
    const saved = new Set(savedFiles.map((f) => f.id))
    return [...savedFiles.map(fresh), ...seeds.filter((f) => !saved.has(f.id))].filter((f) => f.kind !== 'audio')
  }, [savedFiles])
  const threads = useMemo(() => {
    const out = {}
    for (const [k, list] of Object.entries(savedThreads)) out[k] = list.map((m) => (m.attachment ? { ...m, attachment: fresh(m.attachment) } : m))
    return out
  }, [savedThreads])
  const [plans, setPlans] = usePersistentState('plans', seedPlans)
  const [cheers, setCheers] = usePersistentState('cheers', { paul: true })
  const [unread, setUnread] = usePersistentState('unread', { squad: 0, coach: 1 })
  const [typing, setTyping] = useState({ squad: null, coach: null })
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms))

  const append = useCallback(
    (thread, message) => setThreads((t) => ({ ...t, [thread]: [...t[thread], message] })),
    [setThreads],
  )

  const setStatus = useCallback(
    (thread, id, status) =>
      setThreads((t) => ({ ...t, [thread]: t[thread].map((m) => (m.id === id ? { ...m, status } : m)) })),
    [setThreads],
  )

  // Send a message, then simulate delivery, read and a reply
  const send = useCallback(
    (thread, { text, attachment }) => {
      const id = uid()
      const now = new Date().toISOString()
      const message = { id, from: ME, at: now, status: 'sent' }
      if (text) message.text = text
      if (attachment) {
        const file = { ...attachment, id: `f-${id}`, by: ME, at: now }
        message.attachment = file
        if (thread === 'squad' && file.kind !== 'audio') setFiles((fs) => [file, ...fs])
      }
      append(thread, message)

      later(700, () => setStatus(thread, id, 'delivered'))
      later(1800, () => setStatus(thread, id, 'read'))

      const reply = thread === 'squad' ? pick(squadReplies) : { from: 'anna', text: pick(coachReplies) }
      later(2200, () => setTyping((t) => ({ ...t, [thread]: reply.from })))
      later(4200, () => {
        setTyping((t) => ({ ...t, [thread]: null }))
        append(thread, { id: uid(), from: reply.from, text: reply.text, at: new Date().toISOString() })
      })
    },
    [append, setFiles, setStatus],
  )

  const markRead = useCallback((thread) => setUnread((u) => (u[thread] ? { ...u, [thread]: 0 } : u)), [setUnread])

  const toggleAction = useCallback(
    (actionId) =>
      setPlans((p) => ({
        ...p,
        me: { ...p.me, actions: p.me.actions.map((a) => (a.id === actionId ? { ...a, done: !a.done } : a)) },
      })),
    [setPlans],
  )

  const addAction = useCallback(
    (label) =>
      setPlans((p) => ({ ...p, me: { ...p.me, actions: [...p.me.actions, { id: uid(), label, done: false }] } })),
    [setPlans],
  )

  const cheer = useCallback((memberId) => setCheers((c) => ({ ...c, [memberId]: !c[memberId] })), [setCheers])

  const reset = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('northstar.'))
      .forEach((k) => localStorage.removeItem(k))
    location.reload()
  }

  const value = { threads, files, plans, cheers, unread, typing, send, markRead, toggleAction, addAction, cheer, reset }
  return <SquadContext.Provider value={value}>{children}</SquadContext.Provider>
}

export function useSquad() {
  return useContext(SquadContext)
}
