import { useMemo, useState } from 'react'
import { Chips, Img, SearchField } from '../../components/ui'
import { useSquad } from '../../data/SquadContext'
import { members } from '../../data/squad'
import { dayKey, dayLabel, shortDate } from '../../lib/dates'
import { FileTypeTile, Lightbox, PlayBadge, useOpenItem } from './media'

const kinds = [
  { id: 'all', label: 'All' },
  { id: 'photo', label: 'Photos' },
  { id: 'document', label: 'Documents' },
  { id: 'link', label: 'Links' },
]

// Videos shared from a phone sit with the photos
const group = (item) => (item.kind === 'video' ? 'photo' : item.kind)

// Sections shown in the overview, in design order
const overview = [
  { id: 'photo', title: 'Photos' },
  { id: 'document', title: 'Documents', limit: 3 },
  { id: 'link', title: 'Links', limit: 3 },
]

const newestFirst = (a, b) => new Date(b.at) - new Date(a.at)

const sender = (item) => members[item.by]?.short || members[item.by]?.name || 'Someone'

// Text a search can match on
const haystack = (item) => [item.name, sender(item), item.domain, item.ext, item.kind, kinds.find((k) => k.id === item.kind)?.label].filter(Boolean).join(' ').toLowerCase()

// Document or link row
function FileRow({ item, onOpen }) {
  const meta = item.kind === 'link' ? `${item.domain} · ${sender(item)}` : `${sender(item)} · ${item.size} · ${shortDate(item.at)}`
  return (
    <button type="button" className="file-row card" onClick={() => onOpen(item)}>
      <FileTypeTile item={item} />
      <span className="file-row-text">
        <span className={`file-row-name ${item.kind === 'link' ? 'wrap' : ''}`}>{item.name}</span>
        <span className="file-row-meta">
          {item.kind === 'link' && <Img name="link-small.svg" size={14} />}
          {meta}
        </span>
      </span>
      {item.kind === 'document' && <Img name="more.svg" size={20} />}
    </button>
  )
}

// Photo or video tile in the grid
function Tile({ item }) {
  if (item.kind === 'video') {
    return (
      <>
        {item.thumb ? <img src={item.thumb} alt="" loading="lazy" /> : <span className="att-video-blank" />}
        <PlayBadge size={28} />
      </>
    )
  }
  return <img src={item.src} alt="" loading="lazy" />
}

export default function SquadFiles() {
  const { files } = useSquad()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('all')
  const [viewing, setViewing] = useState(null)
  const openItem = useOpenItem(setViewing)

  const counts = useMemo(() => {
    const c = { all: files.length }
    files.forEach((f) => (c[group(f)] = (c[group(f)] || 0) + 1))
    return c
  }, [files])

  // Newest first, grouped by day
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = files
      .filter((f) => kind === 'all' || group(f) === kind)
      .filter((f) => !q || q.split(/\s+/).every((word) => haystack(f).includes(word)))
      .sort(newestFirst)
    const out = []
    for (const item of list) {
      const key = dayKey(item.at)
      if (!out.length || out.at(-1).key !== key) out.push({ key, label: dayLabel(item.at), items: [] })
      out.at(-1).items.push(item)
    }
    return out
  }, [files, kind, query])

  const browsing = kind !== 'all' || query.trim() !== ''

  // Photos as a grid, everything else as rows
  const renderItems = (items) => {
    const photos = items.filter((i) => group(i) === 'photo')
    const others = items.filter((i) => group(i) !== 'photo')
    return (
      <>
        {photos.length > 0 && (
          <div className="photo-grid">
            {photos.map((p) => (
              <button key={p.id} type="button" className="photo-tile" onClick={() => openItem(p)} aria-label={`${p.name} from ${sender(p)}`}>
                <Tile item={p} />
              </button>
            ))}
          </div>
        )}
        {others.map((item) => (
          <FileRow key={item.id} item={item} onOpen={openItem} />
        ))}
      </>
    )
  }

  const options = kinds.filter((k) => k.id === 'all' || counts[k.id]).map((k) => ({ id: k.id, label: k.id === 'all' ? k.label : `${k.label} ${counts[k.id]}` }))

  return (
    <>
      <div className="files-controls">
        <SearchField value={query} onChange={setQuery} placeholder="Search photos, documents, links" />
        <Chips options={options} value={kind} onChange={setKind} />
      </div>

      <section className="files">
        <h2 className="files-title">Shared in Shape squad</h2>

        {browsing && groups.length === 0 && (
          <p className="empty">
            {query ? `Nothing matches “${query}”` : 'Nothing shared yet'}
            {kind !== 'all' ? ` in ${kinds.find((k) => k.id === kind).label.toLowerCase()}` : ''}.
          </p>
        )}

        {browsing
          ? groups.map((g) => (
              <div key={g.key} className="file-day">
                <h3 className="file-day-label">{g.label}</h3>
                {renderItems(g.items)}
              </div>
            ))
          : overview.map((sec) => {
              const items = files.filter((f) => group(f) === sec.id).sort(newestFirst)
              if (!items.length) return null
              const shown = sec.id === 'photo' ? items.slice(0, 3) : items.slice(0, sec.limit)
              const hidden = items.length - shown.length
              return (
                <div key={sec.id} className={`file-section file-section-${sec.id}`}>
                  <div className="file-section-head">
                    <h3>{sec.title}</h3>
                    <button type="button" className="see-all" onClick={() => setKind(sec.id)}>
                      See all
                    </button>
                  </div>
                  {sec.id === 'photo' ? (
                    <div className="photo-grid">
                      {shown.map((p, i) => {
                        const more = i === shown.length - 1 && hidden > 0
                        return (
                          <button key={p.id} type="button" className="photo-tile" onClick={() => (more ? setKind('photo') : openItem(p))} aria-label={more ? `See ${hidden} more photos` : `${p.name} from ${sender(p)}`}>
                            <Tile item={p} />
                            {more && <span className="photo-more">+{hidden}</span>}
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    renderItems(shown)
                  )}
                </div>
              )
            })}

        <div className="files-info">
          <Img name="lock.svg" size={16} />
          <p>Everything here was shared in the squad chat and is visible to all members. Prescriptions and reports from your clinician stay private in Clinician › Documents.</p>
        </div>
      </section>

      <Lightbox item={viewing} onClose={() => setViewing(null)} />
    </>
  )
}
