import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE } from './brand'
import { EditProcessPage } from './pages/EditProcessPage'
import { HomePage } from './pages/HomePage'
import { PolymerLabelPage } from './pages/PolymerLabelPage'
import { PolymerPrintTestPage } from './pages/PolymerPrintTestPage'
import { PrintPage } from './pages/PrintPage'
import { ProcessPage } from './pages/ProcessPage'
import { useSop } from './state/SopStore'

export default function App() {
  const { line } = useSop()
  const location = useLocation()
  const isPrint =
    location.pathname.startsWith('/print') ||
    location.pathname.startsWith('/polymer-label/print-test')

  return (
    <div className={`app-shell${isPrint ? ' app-shell--print' : ''}`}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('main')
          main?.scrollIntoView()
          main?.focus()
        }}
      >
        跳到主要内容
      </a>
      {!isPrint && (
        <header className="topbar">
          <Link className="topbar__brand" to="/">
            <span className="topbar__mark">SOP</span>
            <span className="topbar__name">{APP_NAME}</span>
          </Link>
          <nav className="topbar__nav" aria-label="主导航">
            <Link to="/">工序总览</Link>
            <Link to="/edit/new">新建工序</Link>
            <Link to="/polymer-label">聚合物标签</Link>
            <Link to="/print/all">打印工艺卡</Link>
          </nav>
          <p className="topbar__line">{line.name}</p>
        </header>
      )}
      <main id="main" tabIndex={-1} className={isPrint ? 'main--print' : undefined}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/process/:id" element={<ProcessPage />} />
          <Route path="/edit/:id" element={<EditProcessPage />} />
          <Route path="/polymer-label" element={<PolymerLabelPage />} />
          <Route path="/polymer-label/print-test" element={<PolymerPrintTestPage />} />
          <Route path="/print/:id" element={<PrintPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isPrint && (
        <footer className="footer">
          <p>
            {APP_NAME} · {APP_TAGLINE}
          </p>
        </footer>
      )}
    </div>
  )
}
