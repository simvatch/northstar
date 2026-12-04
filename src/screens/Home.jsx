import { Img, useToast } from '../components/ui'
import { asset } from '../lib/assets'
import Frank from '../components/Frank'

const quickActions = [
  { label: 'Book now', icon: 'home-book.webp' },
  { label: 'Recipe', icon: 'home-recipe.webp' },
]

const reads = [
  { date: 'Monday, Jan 15, 2025', type: 'Guide', title: 'Why should I care about my BMI level?', image: 'read-1.png' },
  { date: 'Tuesday, Jan 9, 2025', type: 'Tutorial', title: 'Effective ways to stay consistent with weight loss', image: 'read-2.png' },
]

// Next step card
function NextStep({ onAction }) {
  return (
    <article className="next-step">
      <span className="next-step-bar" />
      <div className="next-step-body">
        <div className="next-step-head">
          <span className="eyebrow">Your next step</span>
          <Img name="info.svg" size={24} />
        </div>
        <p className="next-step-text">An initial medical consultation can be booked.</p>
        <button type="button" className="pill-btn pill-dark" onClick={onAction}>
          Book your first consultation
        </button>
      </div>
    </article>
  )
}

export default function Home() {
  const toast = useToast()

  return (
    <main className="home">
      <section className="home-hero" style={{ backgroundImage: `url("${asset('home-bg.svg')}")` }}>
        <header className="home-header">
          <button type="button" className="programme-pill" onClick={() => toast('Shape is your only programme for now')} aria-label="Switch programme">
            <Img name="home-logo.png" size={32} className="programme-logo" />
            <Img name="chevron-down.svg" size={24} />
          </button>
          <button type="button" className="account-pill" onClick={() => toast('You have 3 new notifications')} aria-label="Notifications and account">
            <span className="bell">
              <Img name="bell.svg" size={23} />
              <span className="badge">3</span>
            </span>
            <Img name="account.png" size={34} className="account-avatar" />
          </button>
        </header>

        <div className="intro-card">
          <div className="intro-copy">
            <h1>Intro to your Qare Shape programme</h1>
            <button type="button" className="pill-btn pill-light intro-play" onClick={() => toast('Playing intro video…')}>
              <Img name="play.svg" size={18} />
              Play
            </button>
          </div>
          <div className="intro-photo">
            <Img name="home-hero.webp" />
          </div>
        </div>

        <div className="quick-actions">
          {quickActions.map((a) => (
            <button key={a.label} type="button" className={`quick-action ${a.wide ? 'quick-action-wide' : ''}`} onClick={() => toast(`${a.label.trim()} coming soon`)}>
              <Img name={a.icon} size={32} />
              <span>{a.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-sheet">
        <div className="next-steps">
          <NextStep onAction={() => toast('Opening consultation booking…')} />
          <NextStep onAction={() => toast('Opening consultation booking…')} />
        </div>

        <div className="section">
          <h2 className="section-title home-reads-title">Helpful reads</h2>
          <div className="carousel">
            {reads.map((r) => (
              <article key={r.title} className="read-card">
                <Img name={r.image} className="read-cover" />
                <div className="read-body">
                  <p className="read-meta">
                    {r.date} <span>·</span> {r.type}
                  </p>
                  <h3>{r.title}</h3>
                  <button type="button" className="pill-btn pill-outline read-btn" onClick={() => toast('Opening article…')}>
                    Read article
                    <Img name="chevron-right.svg" size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Frank />
    </main>
  )
}
