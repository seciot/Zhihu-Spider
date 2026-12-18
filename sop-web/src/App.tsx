import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { ProcessPage } from './pages/ProcessPage'

export default function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <header className="topbar">
        <Link className="topbar__brand" to="/">
          <span className="topbar__mark">SOP</span>
          <span className="topbar__name">工站作业标准</span>
        </Link>
        <p className="topbar__line">A 线 · 精密组件装配产线</p>
      </header>
      <main id="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/process/:id" element={<ProcessPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>工厂生产 SOP 作业标准工具 · 现场指导用 · 以现行工艺卡为准</p>
      </footer>
    </div>
  )
}
