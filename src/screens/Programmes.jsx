import { useNavigate } from 'react-router-dom'
import { Img, useToast } from '../components/ui'
import { asset } from '../lib/assets'
import { ProgressSegments } from '../components/Progress'
import { usePersistentState } from '../lib/usePersistentState'
import { swapScreens } from '../lib/swapScreens'
import { resetPrototype } from '../lib/resetPrototype'

// Doctor photos in the consultation card, placed as in Figma's 318 × 145 box
const pct = (v, of) => `${(v / of) * 100}%`
const doctors = [
  { name: 'progs-doc-1.png', size: 87.047, left: 26.46, top: 41.26 },
  { name: 'progs-doc-2.png', size: 88.101, left: 114.95, top: 6.16 },
  { name: 'progs-doc-3.png', size: 87.047, left: 207.71, top: 41.26 },
].map((d) => ({ ...d, style: { left: pct(d.left, 318), top: pct(d.top, 145), width: pct(d.size, 318) } }))

// Compact card for a programme not joined yet
function CompactCard({ name, image, tint, fit, onOpen }) {
  return (
    <button type="button" className="progs-card progs-compact" onClick={onOpen}>
      <span className="progs-thumb" style={{ background: tint }}>
        <img src={asset(image)} style={fit} alt="" />
      </span>
      <span className="progs-texts">
        <strong>{name}</strong>
        <span className="progs-chip">Not joined yet</span>
      </span>
      <span className="progs-go">
        <Img name="progs-arrow.svg" size={18} />
      </span>
    </button>
  )
}

// Programme switcher: the first screen, Mind always on top; joining Shape unlocks its card and opens the weight app
export default function Programmes() {
  const navigate = useNavigate()
  const toast = useToast()
  const [joined, setJoined] = usePersistentState('shapeJoined', false)

  const mind = <CompactCard name="Mind" image="progs-mind.webp" tint="#ede8ff" onOpen={() => toast('Mind is coming soon')} />
  const joinShape = () => {
    setJoined(true)
    swapScreens(navigate, '/', 'in')
  }

  return (
    <main className={`progs ${joined ? '' : 'progs-new'}`}>
      <div className="progs-bg" aria-hidden="true">
        <img className="progs-glow progs-glow-warm" src={asset('progs-glow-1.svg')} alt="" />
        <img className="progs-glow progs-glow-cool" src={asset('progs-glow-2.svg')} alt="" />
      </div>

      <button type="button" className="progs-reset" onClick={resetPrototype} aria-label="Reset prototype" />

      <div className="progs-body">
        <section className="progs-group">
          <h1 className="progs-title">Did you know we have...</h1>
          {mind}
          {!joined && <CompactCard name="Shape" image="progs-shape.webp" tint="#fff4d6" fit={{ left: '5.68%', width: '88.65%' }} onOpen={joinShape} />}
        </section>

        <section className="progs-group progs-services">
          <div className="progs-group">
            <h2 className="progs-title">Your usual services</h2>
            {joined && (
              <article className="progs-card progs-shape">
                <div className="progs-shape-top">
                  <h2>Shape</h2>
                  <span className="progs-week">Week 5</span>
                </div>
                <p className="progs-today">
                  <span>Today</span>
                  <strong>2 / 4 tasks</strong>
                </p>
                <ProgressSegments done={2} total={4} className="progs-progress" />
                <button type="button" className="progs-btn" onClick={() => swapScreens(navigate, '/', 'in')}>
                  Open my program
                  <Img name="progs-arrow-white.svg" size={20} />
                </button>
              </article>
            )}
          </div>

          <article className="progs-card progs-visit">
            <div className="progs-doctors" aria-hidden="true">
              {doctors.map((d) => (
                <img key={d.name} src={asset(d.name)} style={d.style} alt="" />
              ))}
              <img className="progs-msg" src={asset('progs-msg.webp')} alt="" />
              <span className="progs-phone">
                <img src={asset('progs-phone.webp')} alt="" />
              </span>
            </div>
            <div className="progs-visit-actions">
              <button type="button" className="progs-btn progs-btn-narrow" onClick={() => toast('Booking a doctor…')}>
                Book a doctor
                <Img name="progs-arrow-white.svg" size={20} />
              </button>
              <button type="button" className="progs-ghost" onClick={() => toast('Opening Qare…')}>
                Go to Qare
              </button>
            </div>
          </article>
        </section>
      </div>
    </main>
  )
}
