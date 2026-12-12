import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Img, useToast } from '../components/ui'
import { asset } from '../lib/assets'
import Frank, { FrankAnimated } from '../components/Frank'
import { useFrank } from '../components/FrankAssistant'
import JourneySheet from './JourneySheet'
import { swapScreens } from '../lib/swapScreens'

const periods = ['1M', '3M', 'All']

const axisY = [
  { label: '110', top: 16 },
  { label: '100', top: 59 },
  { label: '90', top: 102 },
]

const axisX = [
  { label: 'Dec', left: 28 },
  { label: 'Jan', left: 115 },
  { label: 'Feb', left: 210 },
  { label: 'Mar', left: 295 },
]

// Chart label tops are from Figma; SVG text sits on its baseline, 10.4px below the top for 10px Garet
const BASELINE = 10.4

const stats = [
  { label: 'Waist', value: '−9 cm' },
  { label: 'Last 4 weeks', value: '−6.5 kg' },
  { label: 'Weigh-ins', value: '14' },
]

const tasks = [
  { cat: 'TRACK', time: '1 min', title: 'Log your weight', done: true },
  { cat: 'NUTRITION', time: '1 min', title: 'Rate your breakfast', done: true },
  { cat: 'ACTIVITY', time: 'Video · 10 min', title: '10-min seated strength', active: true },
  { cat: 'LEARN', time: 'Article · 4 min', title: 'Why protein matters on your treatment', small: true },
]

const path = [
  { week: 'W3', left: 0, state: 'done' },
  { link: 'done', left: 37.38 },
  { week: 'W4', left: 66.75, state: 'done' },
  { link: 'done', left: 104.13 },
  { week: 'W5', left: 133.5, state: 'current', level: 5 },
  { link: 'todo', left: 180.88 },
  { week: 'W6', left: 210.25, state: 'locked' },
  { link: 'todo', left: 247.63 },
  { week: 'W7', left: 277, state: 'locked' },
]

// Weight stats card
function StatsCard({ toast }) {
  const [period, setPeriod] = useState('3M')
  return (
    <article className="stats-card">
      <div className="stats-top">
        <div className="stats-head">
          <div className="stats-current">
            <p className="stats-label">
              <span className="stats-eyebrow">Your stats</span>
              <button type="button" className="stats-more" onClick={() => toast('Opening your stats…')}>See more »</button>
            </p>
            <p className="stats-value">
              92<span className="stats-dot">.</span>4<span className="stats-space"> </span><span className="stats-unit">kg</span>
            </p>
          </div>
          <div className="period" role="tablist" aria-label="Chart period">
            {periods.map((p) => (
              <button key={p} type="button" role="tab" aria-selected={period === p} className={`period-btn ${period === p ? 'period-on' : ''}`} onClick={() => setPeriod(p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <svg className="weight-chart" viewBox="0 0 303 140" role="img" aria-label="Weight trend from 110 kg in December towards the 90 kg goal">
          <image href={asset('home-weight-plot.svg')} width="321" height="140" preserveAspectRatio="none" />
          {axisY.map((a) => (
            <text key={a.label} x="0" y={a.top + BASELINE}>
              {a.label}
            </text>
          ))}
          <text className="chart-goal" x="34" y={93 + BASELINE}>
            Goal 90 kg
          </text>
          <text className="chart-dose" x="195" y={12 + 9.6}>
            Dose ↑
          </text>
          {axisX.map((a) => (
            <text key={a.label} x={a.left} y={117 + BASELINE}>
              {a.label}
            </text>
          ))}
        </svg>
      </div>
      <div className="stats-tiles">
        {stats.map((s) => (
          <div key={s.label} className="stats-tile">
            <span>{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>
      <div className="stats-actions">
        <button type="button" className="stats-action" onClick={() => toast('Log weight coming soon')}>
          <Img name="home-gauge.svg" size={20} />
          Log weight
        </button>
        <button type="button" className="stats-action" onClick={() => toast('Log food coming soon')}>
          <Img name="home-fork-knife.svg" size={20} />
          Log Food
        </button>
      </div>
    </article>
  )
}

// Streak banner with animated glow
function StreakBanner() {
  return (
    <div className="streak">
      <div className="streak-glow" aria-hidden="true">
        <span className="streak-swirl" />
      </div>
      <div className="streak-card">
        <div className="streak-texts">
          <p className="streak-title">Nice work, John!</p>
          <p className="streak-sub">1 more task for a 3-day streak</p>
        </div>
        <span className="streak-frank" aria-hidden="true">
          <FrankAnimated set="front" viewBox="0 0 127.76 95" width={63.598} height={47.291} />
        </span>
        <Img name="home-banner-tail.svg" className="streak-tail" />
      </div>
    </div>
  )
}

// Today's tasks list
function Tasks({ toast }) {
  return (
    <section className="whats-next">
      <div className="whats-next-top">
        <div className="whats-next-head">
          <h2>What’s next</h2>
          <span className="count-chip">2 / 4 done</span>
        </div>
        <article className="next-card">
          <span className="next-card-bar" />
          <div className="next-card-body">
            <div>
              <div className="next-card-head">
                <span className="next-card-eyebrow">Your next step</span>
                <Img name="home-info.svg" size={24} />
              </div>
              <p className="next-card-text">An initial medical consultation can be booked.</p>
            </div>
            <button type="button" className="next-card-btn" onClick={() => toast('Opening consultation booking…')}>
              Book consultation
            </button>
          </div>
        </article>
      </div>
      <ul className="task-list">
        {tasks.map((t) => (
          <li key={t.title} className={`task ${t.done ? 'task-done' : ''} ${t.active ? 'task-active' : ''}`}>
            <span className="task-circle">{t.done && <Img name="home-task-check.svg" size={14} />}</span>
            <div className="task-texts">
              <p className="task-meta">
                <strong>{t.cat}</strong>
                <span className={t.small ? 'task-time-small' : ''}>{t.time}</span>
              </p>
              <p className="task-title">{t.title}</p>
            </div>
            {t.active && (
              <button type="button" className="task-start" onClick={() => toast('Starting your session…')}>
                <Img name="home-task-play.svg" size={10} />
                Start
              </button>
            )}
            {t.small && (
              <button type="button" className="task-open" onClick={() => toast('Opening article…')} aria-label={`Open ${t.title}`}>
                <Img name="home-task-chevron.svg" size={18} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

// Journey teaser with mini path
function Journey({ onOpen }) {
  return (
    <section className="journey">
      <div className="journey-head">
        <div>
          <h2>Your journey</h2>
          <p>Week 5 of 26 · Level 5</p>
        </div>
        <span className="journey-chip">3 actions to Level 6</span>
      </div>
      <div className="journey-path">
        {path.map((p) =>
          p.link ? (
            <span key={p.left} className={`journey-link journey-link-${p.link}`} style={{ left: p.left }} />
          ) : (
            <div key={p.week} className={`journey-step journey-${p.state}`} style={{ left: p.left }}>
              <span className="journey-circle">
                {p.state === 'done' && <Img name="home-journey-check.svg" size={16} />}
                {p.state === 'locked' && <Img name="home-journey-lock.svg" size={14} />}
                {p.level}
              </span>
              <span className="journey-week">{p.week}</span>
            </div>
          ),
        )}
      </div>
      <button type="button" className="journey-btn" onClick={onOpen}>
        See what’s coming
      </button>
    </section>
  )
}

// Band behind the clock: shows the hero, with the white sheet rising into it pixel for pixel
function StatusBand({ sheetRef, onCovered }) {
  const bandRef = useRef(null)
  const [white, setWhite] = useState(0)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const sheet = sheetRef.current
      const band = bandRef.current
      if (!sheet || !band) return
      const h = band.offsetHeight
      const top = sheet.getBoundingClientRect().top
      setHeight(h)
      setWhite(Math.round(h - Math.min(Math.max(top, 0), h)))
      onCovered(top <= 0)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [sheetRef, onCovered])

  const waves = { backgroundImage: `url("${asset('home-waves.svg')}")` }
  const full = height > 0 && white >= height

  // A fresh element per step, so iOS re-reads the colour behind the clock
  return full ? (
    <div key="white" className="home-status home-status-white" ref={bandRef} aria-hidden="true" />
  ) : (
    <div key={white} className="home-status" ref={bandRef} aria-hidden="true">
      <div className="home-waves" style={waves} />
      {white > 0 && <div className="home-status-sheet" style={{ top: height - white }} />}
    </div>
  )
}

export default function Home() {
  const toast = useToast()
  const { openChat } = useFrank()
  const sheetRef = useRef(null)
  const [covered, setCovered] = useState(false)
  const [journeyOpen, setJourneyOpen] = useState(false)
  const navigate = useNavigate()
  const waves = { backgroundImage: `url("${asset('home-waves.svg')}")` }

  return (
    <main className={`home ${covered ? 'home-covered' : ''}`}>
      <StatusBand sheetRef={sheetRef} onCovered={setCovered} />
      <header className="home-top">
        <div className="home-top-left">
          <button type="button" className="home-programme" onClick={() => swapScreens(navigate, '/programmes', 'out')} aria-label="Switch programme">
            <Img name="home-logo.png" size={32} className="home-programme-logo" />
            <Img name="chevron-down.svg" size={24} />
          </button>
          <button type="button" className="home-play" onClick={() => toast('Playing intro video…')}>
            <Img name="play.svg" size={17.778} />
            Play
          </button>
        </div>
        <button type="button" className="home-account" onClick={() => toast('You have 3 new notifications')} aria-label="Notifications and account">
          <Img name="home-bell.svg" size={20} />
          <span className="home-avatar">
            <Img name="home-avatar.png" />
          </span>
          <span className="home-badge">3</span>
        </button>
      </header>

      <section className="home-hero">
        <div className="home-waves" style={waves} />
        <StatsCard toast={toast} />
      </section>

      <section className="home-sheet" ref={sheetRef}>
        <div className="home-sheet-top">
          <StreakBanner />
          <Tasks toast={toast} />
        </div>
        <Journey onOpen={() => setJourneyOpen(true)} />
        <button type="button" className="ask-frank" onClick={() => openChat({ rise: true })} aria-label="Message Frank">
          <span>Message</span>
          <Img name="home-microphone.svg" size={16} />
          <Img name="home-plus-circle.svg" size={24} />
        </button>
      </section>

      <Frank />
      <JourneySheet open={journeyOpen} onClose={() => setJourneyOpen(false)} />
    </main>
  )
}
