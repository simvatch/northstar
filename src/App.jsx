import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import TabBar from './components/TabBar'
import { ToastProvider } from './components/ui'
import { FrankProvider } from './components/FrankAssistant'
import { SquadProvider } from './data/SquadContext'
import Home from './screens/Home'
import Squad from './screens/squad/Squad'
import Community from './screens/Community'
import Library from './screens/Library'
import Clinic from './screens/Clinic'

// Scroll to top on screen change
function ScrollReset() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <SquadProvider>
          <FrankProvider>
          <ScrollReset />
          <div className="app">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/squad" element={<Navigate to="/squad/chat" replace />} />
              <Route path="/squad/:tab" element={<Squad />} />
              <Route path="/community" element={<Community />} />
              <Route path="/library" element={<Library />} />
              <Route path="/clinic" element={<Clinic />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <TabBar />
          </div>
          </FrankProvider>
        </SquadProvider>
      </ToastProvider>
    </HashRouter>
  )
}
