import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/base.css'
import './styles/screens.css'
import './styles/squad.css'
import './styles/pages.css'
import App from './App.jsx'

// Open on the programme switcher
if (!location.hash || location.hash === '#/') location.replace('#/programmes')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
