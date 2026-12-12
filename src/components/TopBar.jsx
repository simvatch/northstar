import { useNavigate } from 'react-router-dom'
import { Img, useToast } from './ui'
import { swapScreens } from '../lib/swapScreens'

// Programme switcher and account pill
export default function TopBar({ showBell = true, variant = 'yellow' }) {
  const toast = useToast()
  const navigate = useNavigate()
  return (
    <>
    <div className="status-fill" aria-hidden="true" />
    <header className={`topbar topbar-${variant}`}>
      <button type="button" className="programme-pill" onClick={() => swapScreens(navigate, '/programmes', 'out')} aria-label="Switch programme">
        <Img name="home-logo.png" size={32} className="programme-logo" />
        <Img name="chevron-down.svg" size={24} />
      </button>
      <button type="button" className="account-pill" onClick={() => toast('You have 3 new notifications')} aria-label="Notifications and account">
        {showBell && (
          <span className="bell">
            <Img name="bell.svg" size={23} />
            <span className="badge">3</span>
          </span>
        )}
        <Img name="account.png" size={34} className="account-avatar" />
      </button>
    </header>
    </>
  )
}
