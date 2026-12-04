import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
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
      <h1 style={{ marginTop: 0 }}>Settings</h1>
      <p>Configure your preferences here.</p>
    </main>
  )
}
