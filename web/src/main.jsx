import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Arena from './arena/Arena.jsx'
import './styles.css'

function tabFromHash() {
  return window.location.hash === '#gallery' ? 'gallery' : 'arena'
}

function Root() {
  const [tab, setTab] = useState(tabFromHash)
  const [evidence, setEvidence] = useState(null)

  useEffect(() => {
    const on = () => setTab(tabFromHash())
    window.addEventListener('hashchange', on)
    fetch(`${import.meta.env.BASE_URL}devnet-evidence.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setEvidence(j))
      .catch(() => {})
    return () => window.removeEventListener('hashchange', on)
  }, [])

  return (
    <>
      <nav className="tabs page-tabs">
        <a href="#arena" className={tab === 'arena' ? 'on' : ''}>
          AI Tavern · live odds
        </a>
        <a href="#gallery" className={tab === 'gallery' ? 'on' : ''}>
          Gallery one-truth markets
        </a>
      </nav>
      {tab === 'arena' ? (
        <main className="page arena-page">
          <Arena evidence={evidence} />
        </main>
      ) : (
        <App />
      )}
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
