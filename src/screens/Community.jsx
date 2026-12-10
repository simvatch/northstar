import { useState } from 'react'
import TopBar from '../components/TopBar'
import Frank from '../components/Frank'
import { Img, Sheet, Squircle, useToast } from '../components/ui'
import { asset } from '../lib/assets'

const seedTopics = [
  { id: 't1', title: 'Weight loss medications', time: '05:21', preview: 'Hey there! Just a quick note from your weight loss doctor—please take a moment to check this out!', icon: 'topic-meds.png', unread: 1, faded: true },
  { id: 't2', title: 'Coach Max Fitwell', time: '02.12', preview: 'I’ve got some personalized tips to boost your progress!', icon: 'topic-max.webp', bg: '#b6dbff' },
  { id: 't3', title: 'Dr. Quinn West, dietician', time: '05.12', preview: 'Remember to stay hydrated and keep your meals balanced. You’ve got this!', icon: 'topic-quinn.webp', bg: '#9be1bd' },
]

// One topic row
function Topic({ topic, onOpen }) {
  return (
    <div className="squircle-shadow topic-shadow">
    <Squircle as="button" type="button" radius={28} stroke="#ededed" className="topic topic-smooth" onClick={onOpen}>
      <span className="topic-icon" style={{ background: topic.bg }}>
        {topic.icon ? <Img name={topic.icon} size={48} /> : <span className="topic-emoji">💬</span>}
      </span>
      <span className="topic-info">
        <span className="topic-head">
          <span className="topic-title">{topic.title}</span>
          <span className="topic-time">
            {topic.time}
            <Img name="caret-right.svg" size={16} />
          </span>
        </span>
        <span className="topic-row">
          <span className="topic-preview">
            {topic.author && <b>{topic.author}: </b>}
            {topic.preview}
          </span>
          {topic.unread > 0 && <span className={`topic-badge ${topic.faded ? 'faded' : ''}`}>{topic.unread}</span>}
        </span>
      </span>
    </Squircle>
    </div>
  )
}

export default function Community() {
  const toast = useToast()
  const [joined, setJoined] = useState(false)
  const [topics, setTopics] = useState(seedTopics)
  const [newOpen, setNewOpen] = useState(false)
  const [draft, setDraft] = useState({ title: '', body: '' })

  const create = (e) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    const now = new Date()
    setTopics((t) => [
      { id: `t${Date.now()}`, title: draft.title.trim(), preview: draft.body.trim() || 'Be the first to reply', author: 'You', time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, bg: '#fff2cc' },
      ...t,
    ])
    setDraft({ title: '', body: '' })
    setNewOpen(false)
    toast('Topic posted to the community')
  }

  return (
    <main className="screen">
      <TopBar />
      <div className="screen-body community">
        <section className="section">
          <div className="section-head community-head">
            <h1 className="page-title">Community</h1>
            <button type="button" className="new-topic" onClick={() => setNewOpen(true)}>
              New topic
              <Img name="plus.svg" size={12} />
            </button>
          </div>

          <div className="squircle-shadow event-banner-shadow">
          <Squircle as="article" radius={44} stroke="rgba(0, 0, 0, 0.07)" className="event-banner" style={{ backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(0,0,0,0.75) 68.479%), url("${asset('banner.webp')}")` }}>
            <div className="event-info">
              <p className="event-date">Saturday, 12 February · 10:00 AM</p>
              <h2>Park Run in Richmond</h2>
            </div>
            <div className="event-actions">
              <button
                type="button"
                className={`event-btn ${joined ? 'event-btn-joined' : ''}`}
                onClick={() => {
                  setJoined((j) => !j)
                  toast(joined ? 'You’ve left the Park Run' : 'You’re going! See you in Richmond 🏃')
                }}
              >
                {joined ? 'Going ✓' : 'Join now'}
              </button>
              <button type="button" className="event-btn event-btn-ghost" onClick={() => toast('Richmond Park, Roehampton Gate · 5 km, all paces welcome')}>
                Details
              </button>
            </div>
          </Squircle>
          </div>
        </section>

        <section className="section topics-section">
          <h2 className="section-title">Trending topic</h2>
          <Topic
            topic={{ title: 'Sustainable Weight Loss', time: '05.12', author: 'Alex', preview: 'just keep your eyes on those weight loss goals and try to eat balanced meals. You’ve totally got this!', icon: 'topic-trending.png', unread: 3 }}
            onOpen={() => toast('Opening topic…')}
          />
        </section>

        <section className="section topics-section">
          <div className="section-head">
            <h2 className="section-title">
              All topics <span className="count">({21 + topics.length})</span>
            </h2>
            <button type="button" className="see-all muted" onClick={() => toast('All topics coming soon')}>
              See all
            </button>
          </div>
          {topics.map((t) => (
            <Topic key={t.id} topic={t} onOpen={() => toast('Opening topic…')} />
          ))}
        </section>

        <section className="section">
          <h2 className="section-title">Need to talk to someone?</h2>
          <div className="squircle-shadow talk-shadow">
          <Squircle as="button" type="button" radius={28} stroke="#f2eeee" className="talk-card" onClick={() => toast('Opening clinician chat…')}>
            <span className="talk-icon">
              <Img name="stethoscope-32.svg" size={32} />
            </span>
            <span className="talk-text">
              <b>Talk to a clinician</b>
              <span>Get support with your plan or medication.</span>
            </span>
            <Img name="caret-right.svg" size={16} />
          </Squircle>
          </div>
          <div className="squircle-shadow talk-shadow">
          <Squircle as="button" type="button" radius={28} stroke="#f2eeee" className="talk-card" onClick={() => toast('Opening customer service…')}>
            <span className="talk-icon">
              <Img name="headset.svg" size={32} />
            </span>
            <span className="talk-text">
              <b>Customer Service</b>
              <span>Talk about payments, accounts, or process issues</span>
            </span>
            <Img name="caret-right.svg" size={16} />
          </Squircle>
          </div>
        </section>
      </div>
      <Frank />

      <Sheet open={newOpen} onClose={() => setNewOpen(false)} title="Start a new topic">
        <form className="link-form" onSubmit={create}>
          <input className="text-input" placeholder="Topic title" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} autoFocus required />
          <textarea className="text-input" rows={4} placeholder="What would you like to talk about?" value={draft.body} onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))} />
          <button type="submit" className="pill-btn pill-dark">
            Post topic
          </button>
        </form>
      </Sheet>
    </main>
  )
}
