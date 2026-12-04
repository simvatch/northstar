import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { usePersistentState } from '../lib/usePersistentState'
import { MEDIA, loadUrls, putMedia, urlFor } from '../lib/mediaStore'
import { ME, coachReplies, seedCoachMessages, seedFiles, seedPlans, seedSquadMessages, squadReplies } from './squad'

const SquadContext = createContext(null)

// Seeded files always come from the current build, never from saved data
const seeds = seedFiles()
const seedById = Object.fromEntries(seeds.map((f) => [f.id, f]))
const fresh = (item) => (item && seedById[item.id] ? { ...item, ...seedById[item.id] } : item)

const uid = () => Math.random().toString(36).slice(2, 10)

// Swap stored media references for playable URLs
const withUrl = (item, urls) => (item?.src?.startsWith(MEDIA) ? { ...item, src: urls[item.src] || '' } : item)

// Every media reference in saved chats and files
function mediaRefs(threads, files) {
  const refs = new Set()
  for (const list of Object.values(threads)) for (const m of list) if (m.attachment?.src?.startsWith(MEDIA)) refs.add(m.attachment.src)
  for (const f of files) if (f.src?.startsWith(MEDIA)) refs.add(f.src)
  return [...refs]
}
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export function SquadProvider({ children }) {
  const [savedThreads, setThreads] = usePersistentState('threads', () => ({ squad: seedSquadMessages(), coach: seedCoachMessages() }))
  const [savedFiles, setFiles] = usePersistentState('files', seedFiles)
  const [mediaUrls, setMediaUrls] = useState({})

  // Move media saved as text by earlier versions into IndexedDB, then load every stored file
  useEffect(() => {
    let cancelled = false
    const move = async (item) => {
      if (!item?.src?.startsWith('data:')) return item
      const ref = MEDIA + (item.id || uid())
      const blob = await (await fetch(item.src)).blob()
      await putMedia(ref, blob)
      return { ...item, src: ref }
    }
    ;(async () => {
      const legacy = Object.values(savedThreads).some((l) => l.some((m) => m.attachment?.src?.startsWith('data:'))) || savedFiles.some((f) => f.src?.startsWith('data:'))
      let t = savedThreads
      let f = savedFiles
      if (legacy) {
        try {
          t = {}
          for (const [k, list] of Object.entries(savedThreads)) t[k] = await Promise.all(list.map(async (m) => (m.attachment ? { ...m, attachment: await move(m.attachment) } : m)))
          f = await Promise.all(savedFiles.map(move))
          if (cancelled) return
          setThreads(t)
          setFiles(f)
        } catch {
          return
        }
      }
      const urls = await loadUrls(mediaRefs(t, f))
      if (!cancelled) setMediaUrls((u) => ({ ...u, ...urls }))
    })()
    return () => {
      cancelled = true
    }
    // Runs once on start-up
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const files = useMemo(() => {
    const saved = new Set(savedFiles.map((f) => f.id))
    return [...savedFiles.map(fresh), ...seeds.filter((f) => !saved.has(f.id))].filter((f) => f.kind !== 'audio').map((f) => withUrl(f, mediaUrls))
  }, [savedFiles, mediaUrls])
  const threads = useMemo(() => {
    const out = {}
    for (const [k, list] of Object.entries(savedThreads)) out[k] = list.map((m) => (m.attachment ? { ...m, attachment: withUrl(fresh(m.attachment), mediaUrls) } : m))
    return out
  }, [savedThreads, mediaUrls])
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
        const { blob, ...rest } = attachment
        const file = { ...rest, id: `f-${id}`, by: ME, at: now }
        // Keep the file itself in IndexedDB and only a reference in the saved chat
        if (blob) {
          const ref = MEDIA + file.id
          file.src = ref
          setMediaUrls((u) => ({ ...u, [ref]: urlFor(ref, blob) }))
          putMedia(ref, blob).catch(() => {})
        }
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

  const value = useMemo(
    () => ({ threads, files, plans, cheers, unread, typing, send, markRead, toggleAction, addAction, cheer, reset }),
    // reset never changes behaviour between renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [threads, files, plans, cheers, unread, typing, send, markRead, toggleAction, addAction, cheer],
  )
  return <SquadContext.Provider value={value}>{children}</SquadContext.Provider>
}

export function useSquad() {
  return useContext(SquadContext)
}
