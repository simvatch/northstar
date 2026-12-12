import { useState } from 'react'
import TopBar from '../components/TopBar'
import Frank from '../components/Frank'
import { Img, SearchField, useToast } from '../components/ui'
import { asset } from '../lib/assets'

const consultations = [
  // crop: [left, top, width, height] of the image inside its frame, as in Figma
  { label: 'Improve my sleep', icon: 'care-sleep.webp', w: 45, h: 48, bg: '#b6dbff', shadow: 'rgba(182,219,255,0.2)' },
  { label: 'See a physio', icon: 'care-physio2.webp', w: 48, h: 48, crop: ['-15.73%', '-19.25%', '137.5%', '137.5%'], bg: '#cceddd', shadow: 'rgba(155,225,189,0.2)' },
  { label: 'Manage your Stress', icon: 'care-stress.webp', w: 48, h: 48, bg: '#fbdda2', shadow: 'rgba(255,255,182,0.2)', drop: '0 8.866px 6.65px', wide: true },
  { label: 'See an endocrinologist', icon: 'care-endo2.webp', w: 48, h: 57.455, crop: ['-16.67%', '-5.7%', '133.33%', '111.39%'], bg: '#ffcfd2', shadow: 'rgba(255,92,97,0.1)' },
]

const previous = [
  { name: 'Dr Alice Dupont', time: '05.21', icon: 'dr-alice.png', unread: 6 },
  { name: 'Dr. Quinn West, dietician', time: '05.12', preview: 'Remember to stay hydrated and keep your meals balanced. You’ve got this!', icon: 'dr-quinn.png' },
  { name: 'Dr. Quinn West, dietician', time: '05.12', preview: 'Remember to stay hydrated and keep your meals balanced. You’ve got this!', icon: 'dr-quinn.png' },
]

export default function Clinic() {
  const toast = useToast()
  const [query, setQuery] = useState('')

  return (
    <main className="screen">
      <TopBar />
      <div className="screen-body clinic">
        <div className="clinic-top">
        <section className="section">
          <h1 className="clinic-title">
            <Img name="clinic-steth.svg" size={32} />
            Qare Clinic
          </h1>
          <button type="button" className="clinic-cta" onClick={() => toast('Connecting you with a doctor…')}>
            Speak to a doctor
          </button>
        </section>

        <section className="section">
          <h2 className="section-title">Other consultations</h2>
          <div className="carousel consult-row">
            {consultations.map((c) => (
              <button key={c.label} type="button" className={`consult ${c.wide ? 'consult-wide' : ''}`} style={{ background: c.bg, filter: `drop-shadow(${c.drop || '0 8px 6px'} ${c.shadow})` }} onClick={() => toast(`${c.label}: booking coming soon`)}>
                <span className="consult-art" style={{ width: c.w, height: c.h }}>
                  {c.crop ? (
                    <img src={asset(c.icon)} alt="" className="consult-crop" style={{ left: c.crop[0], top: c.crop[1], width: c.crop[2], height: c.crop[3] }} />
                  ) : (
                    <img src={asset(c.icon)} alt="" width={c.w} height={c.h} />
                  )}
                </span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </section>
        </div>

        <section className="section clinic-library">
          <h2 className="section-title">Medical advice library</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (query.trim()) toast(`Searching the medical library for “${query.trim()}”…`)
            }}
          >
            <SearchField value={query} onChange={setQuery} placeholder="Search medical DB" icon="magnifier.svg" />
          </form>
        </section>

        <section className="section clinic-previous">
          <h2 className="section-title">Previous consultations</h2>
          {previous.map((p, i) => (
            <button key={i} type="button" className="topic" onClick={() => toast(`Opening your consultation with ${p.name}…`)}>
              <span className="topic-icon">
                <Img name={p.icon} size={48} />
              </span>
              <span className="topic-info">
                <span className="topic-head">
                  <span className="topic-title topic-title-badged">
                    <span className="topic-name">{p.name}</span>
                    {p.unread && <span className="topic-badge">{p.unread}</span>}
                  </span>
                  <span className="topic-time">
                    {p.time}
                    <Img name="caret-right.svg" size={16} />
                  </span>
                </span>
                {p.preview && (
                  <span className="topic-row">
                    <span className="topic-preview">{p.preview}</span>
                  </span>
                )}
              </span>
            </button>
          ))}
        </section>
      </div>
      <Frank />
    </main>
  )
}
