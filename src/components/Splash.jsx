import { useEffect, useState } from 'react'
import { asset } from '../lib/assets'

// Launch splash: Qare logo animation from Figma, then fades into the app
export default function Splash() {
  const [phase, setPhase] = useState('play')

  useEffect(() => {
    const fade = setTimeout(() => setPhase('fade'), 2200)
    const done = setTimeout(() => setPhase('done'), 2500)
    return () => {
      clearTimeout(fade)
      clearTimeout(done)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <div className={`splash ${phase === 'fade' ? 'splash-out' : ''}`} aria-hidden="true">
      <div className="splash-logo">
        <img className="splash-wordmark" src={asset('splash-wordmark.svg')} alt="" />
        <div className="splash-symbol">
          <div className="splash-half splash-left">
            <img src={asset('splash-dot-left.svg')} alt="" />
            <span className="splash-block splash-honey" />
          </div>
          <div className="splash-half splash-right">
            <img src={asset('splash-dot-right.svg')} alt="" />
            <span className="splash-block splash-mint" />
          </div>
        </div>
      </div>
    </div>
  )
}
