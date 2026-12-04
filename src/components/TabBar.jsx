import { NavLink, useLocation } from 'react-router-dom'
import { MaskIcon } from './ui'
import { useSquad } from '../data/SquadContext'
import { lastSquadTab } from '../screens/squad/lastTab'

const tabs = [
  { to: '/', label: 'Home', icon: 'nav-house.svg', end: true },
  { to: '/squad', label: 'Squad', icon: 'nav-squad.svg' },
  { to: '/community', label: 'Community', icon: 'nav-community.svg' },
  { to: '/library', label: 'Library', icon: 'nav-library.svg' },
  { to: '/clinic', label: 'Clinic', icon: 'nav-clinic.svg' },
]

// Black bottom navigation bar with a sliding selection pill
export default function TabBar() {
  const { unread } = useSquad()
  const { pathname } = useLocation()
  const squadDot = unread.squad + unread.coach > 0
  const index = Math.max(
    0,
    tabs.findIndex((t) => (t.end ? pathname === t.to : pathname.startsWith(t.to))),
  )

  return (
    <nav className="tabbar" aria-label="Main" style={{ '--index': index, '--tabs': tabs.length }}>
      <span className="tab-pill" aria-hidden="true" />
      {tabs.map((t, i) => (
        <NavLink key={t.to} to={t.to === '/squad' ? `/squad/${lastSquadTab.current}` : t.to} end={t.end} className={`tab ${i === index ? 'tab-active' : ''}`}>
          <span className="tab-icon">
            <MaskIcon name={t.icon} size={20} />
            {t.label === 'Squad' && squadDot && <span className="tab-dot" />}
          </span>
          <span className="tab-label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
