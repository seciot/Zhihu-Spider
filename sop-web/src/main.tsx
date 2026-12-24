import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App'
import { SopProvider } from './state/SopStore'
import './index.css'

const isDesktopShell =
  window.location.protocol === 'file:' || Boolean(window.sopDesktop?.isDesktop)

const Router = isDesktopShell ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <SopProvider>
        <App />
      </SopProvider>
    </Router>
  </StrictMode>,
)
