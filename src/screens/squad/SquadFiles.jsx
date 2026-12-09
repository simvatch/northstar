import { useMemo, useState } from 'react'
import { Chips, Img, SearchField } from '../../components/ui'
import { useSquad } from '../../data/SquadContext'
import { members } from '../../data/squad'
import { shortDate, weekKey, weekLabel } from '../../lib/dates'
import { FileTypeTile, Lightbox, PlayBadge, useOpenItem } from './media'

const kinds = [
  { id: 'all', label: 'All' },
  { id: 'photo', label: 'Photos' },
  { id: 'document', label: 'Documents' },
  { id: 'link', label: 'Links' },
]

// Videos shared from a phone sit with the photos
const group = (item) => (item.kind === 'video' ? 'photo' : item.kind)

// Rows shown per week before See all, and weeks shown per step in the overview
const WEEK_LIMIT = 3
const WEEK_STEP = 2

const newestFirst = (a, b) => new Date(b.at) - new Date(a.at)

// Newest week first, items newest first within each week
function byWeek(list) {
  const out = []
  for (const item of [...list].sort(newestFirst)) {
    const key = weekKey(item.at)
    if (!out.length || out.at(-1).key !== key) out.push({ key, label: weekLabel(item.at), items: [] })
    out.at(-1).items.push(item)
  }
  return out
}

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
  const [openWeeks, setOpenWeeks] = useState({})
  const [weekCount, setWeekCount] = useState(WEEK_STEP)
  const openItem = useOpenItem(setViewing)

  const counts = useMemo(() => {
    const c = { all: files.length }
    files.forEach((f) => (c[group(f)] = (c[group(f)] || 0) + 1))
    return c
  }, [files])

  // Filtered and searched results, grouped by week
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return byWeek(files.filter((f) => kind === 'all' || group(f) === kind).filter((f) => !q || q.split(/\s+/).every((word) => haystack(f).includes(word))))
  }, [files, kind, query])

  // Overview: photos on top, then documents and links arranged by week
  const photos = useMemo(() => files.filter((f) => group(f) === 'photo').sort(newestFirst), [files])
  const weeks = useMemo(() => byWeek(files.filter((f) => group(f) === 'document' || group(f) === 'link')), [files])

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
              <div key={g.key} className="file-section">
                <div className="file-section-head">
                  <h3>{g.label}</h3>
                </div>
                {renderItems(g.items)}
              </div>
            ))
          : (
              <>
                {photos.length > 0 && (
                  <div className="file-section file-section-photo">
                    <div className="file-section-head">
                      <h3>Photos</h3>
                      <button type="button" className="see-all" onClick={() => setKind('photo')}>
                        See all
                      </button>
                    </div>
                    <div className="photo-grid">
                      {photos.slice(0, 3).map((p, i) => {
                        const hidden = photos.length - 3
                        const more = i === 2 && hidden > 0
                        return (
                          <button key={p.id} type="button" className="photo-tile" onClick={() => (more ? setKind('photo') : openItem(p))} aria-label={more ? `See ${hidden} more photos` : `${p.name} from ${sender(p)}`}>
                            <Tile item={p} />
                            {more && <span className="photo-more">+{hidden}</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {weeks.slice(0, weekCount).map((w) => {
                  const open = openWeeks[w.key]
                  const extra = w.items.length > WEEK_LIMIT
                  return (
                    <div key={w.key} className="file-section">
                      <div className="file-section-head">
                        <h3>{w.label}</h3>
                        {extra && (
                          <button type="button" className="see-all" onClick={() => setOpenWeeks((o) => ({ ...o, [w.key]: !open }))} aria-expanded={!!open}>
                            {open ? 'Show less' : 'See all'}
                          </button>
                        )}
                      </div>
                      {renderItems(open ? w.items : w.items.slice(0, WEEK_LIMIT))}
                    </div>
                  )
                })}

                {weeks.length > weekCount && (
                  <button type="button" className="pill-btn pill-outline files-earlier" onClick={() => setWeekCount((c) => c + WEEK_STEP)}>
                    Earlier weeks
                  </button>
                )}
              </>
            )}

        <div className="files-info">
          <Img name="lock.svg" size={16} />
          <p>Everything here was shared in the squad chat and is visible to all members. Prescriptions and reports from your clinician stay private in Clinician › Documents.</p>
        </div>
      </section>

      <Lightbox item={viewing} onClose={() => setViewing(null)} />
    </>
  )
}
