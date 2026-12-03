import { useEffect, useState } from 'react'

function App() {
  const [status, setStatus] = useState<'checking...' | 'ok' | 'unreachable'>('checking...')

  useEffect(() => {
    let active = true
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (active) setStatus(data?.status === 'ok' ? 'ok' : 'unreachable')
      })
      .catch(() => {
        if (active) setStatus('unreachable')
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <main
      style={{
        margin: 'auto',
        padding: '2rem',
        maxWidth: '36rem',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        background: 'var(--code-bg)',
      }}
    >
      <h1 style={{ marginTop: 0 }}>KRT Website</h1>
      <p style={{ marginBottom: '1.25rem' }}>
        Welcome to the KRT example page. Frontend (React + Vite) and backend
        (FastAPI) are up and running.
      </p>
      <p>
        Backend health: <code>{status}</code>
      </p>
    </main>
  )
}

export default App
