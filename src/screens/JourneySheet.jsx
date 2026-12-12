import { Img, Sheet } from '../components/ui'
import { ProgressSegments } from '../components/Progress'

// Programme steps, from the Figma journey sheet
const steps = [
  { label: 'WEEK 1', title: 'Getting started', text: 'Starter kit, first consultation', reward: 'Badge · First step', state: 'done' },
  { label: 'WEEKS 2–4', title: 'Building first habits', text: '21 actions completed', reward: 'Badge · Habit builder', state: 'done' },
  { label: 'WEEK 5 · NOW', title: 'Move more, gently', text: 'Seated strength, daily walks, protein at every meal', state: 'now', level: 5 },
  { label: 'WEEK 6', title: 'Mindful eating', text: 'Hunger cues, eating slowly, handling cravings', reward: 'Unlocks · High-protein recipe pack', state: 'locked', icon: 'journey-lock.svg' },
  { label: 'WEEK 8', title: 'Follow-up consultation', text: 'Review your progress and treatment with your GP', state: 'locked', icon: 'journey-lock.svg' },
  { label: 'WEEK 12', title: 'Halfway review', text: 'Your progress, a new action plan', reward: 'Badge · Halfway hero', state: 'locked', icon: 'journey-steth.svg' },
  { label: 'WEEK 26', title: 'Final review', text: 'Your maintenance plan for the long term', state: 'locked', icon: 'journey-steth.svg' },
]

// Rail node for one step
function Node({ step }) {
  if (step.state === 'done') {
    return (
      <span className="jp-node jp-node-done">
        <Img name="journey-check.svg" size={16} />
      </span>
    )
  }
  if (step.state === 'now') return <span className="jp-node jp-node-now">{step.level}</span>
  return (
    <span className="jp-node jp-node-locked">
      <Img name={step.icon} size={15} />
    </span>
  )
}

// Full journey: level card and the week-by-week path
export default function JourneySheet({ open, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} label="Your journey" className="journey-sheet">
      <div className="js-header">
        <div>
          <h2>Your journey</h2>
          <p>Shape programme · 26 weeks</p>
        </div>
        <button type="button" className="js-close" onClick={onClose} aria-label="Close">
          <Img name="journey-close.svg" size={14} />
        </button>
      </div>

      <section className="js-level">
        <div className="js-level-row">
          <div>
            <p className="js-level-eyebrow">LEVEL 5</p>
            <p className="js-level-title">Week 5 · Move more, gently</p>
          </div>
          <span className="js-level-node">5</span>
        </div>
        <span className="js-xp" role="progressbar" aria-valuenow={7} aria-valuemin={0} aria-valuemax={10}>
          <span className="js-xp-fill bar-fill" style={{ width: '70%' }} />
        </span>
        <p className="js-level-note">7 / 10 actions this week · 3 more to unlock Level 6</p>
      </section>

      <ol className="jp">
        {steps.map((s, i) => (
          <li key={s.title} className={`jp-step jp-${s.state}`}>
            <span className="jp-rail">
              <Node step={s} />
              {i < steps.length - 1 && <span className="jp-line" />}
            </span>
            <div className="jp-card">
              <p className="jp-label">{s.label}</p>
              <p className="jp-title">{s.title}</p>
              <p className="jp-text">{s.text}</p>
              {s.reward && (
                <span className="jp-reward">
                  <Img name={s.state === 'done' ? 'journey-gift.svg' : 'journey-gift-grey.svg'} size={12} />
                  {s.reward}
                </span>
              )}
              {s.state === 'now' && (
                <span className="jp-today">
                  <ProgressSegments done={2} total={4} className="jp-segments" />
                  Today 2/4
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Sheet>
  )
}
