import { NavLink, Navigate, useParams } from 'react-router-dom'
import TopBar from '../../components/TopBar'
import Frank from '../../components/Frank'
import { lastSquadTab } from './lastTab'
import SquadChat from './SquadChat'
import SquadGoals from './SquadGoals'
import SquadFiles from './SquadFiles'

const sections = [
  { id: 'chat', label: 'Chat' },
  { id: 'goals', label: 'Goals' },
  { id: 'files', label: 'Files' },
]

// Chat / Goals / Files switcher
function Segmented() {
  const { tab } = useParams()
  const index = Math.max(0, sections.findIndex((s) => s.id === tab))
  return (
    <nav className="segmented" aria-label="Squad sections" style={{ '--index': index }}>
      <span className="tab-pill" aria-hidden="true" />
      {sections.map((s) => (
        <NavLink key={s.id} to={`/squad/${s.id}`} replace className={({ isActive }) => `segment ${isActive ? 'segment-active' : ''}`}>
          {s.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function Squad() {
  const { tab } = useParams()
  if (!sections.some((s) => s.id === tab)) return <Navigate to="/squad/chat" replace />

  lastSquadTab.current = tab
  const chat = tab === 'chat'
  return (
    <main className={`screen ${chat ? 'screen-fixed' : ''}`}>
      <TopBar />
      <div className={`squad-switch ${chat ? '' : 'squad-switch-sticky'}`}>
        <Segmented />
      </div>
      {chat ? (
        <SquadChat />
      ) : (
        <div key={tab} className="screen-body squad-body">
          {tab === 'goals' ? <SquadGoals /> : <SquadFiles />}
        </div>
      )}
      {!chat && <Frank />}
    </main>
  )
}
