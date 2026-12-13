import { useEffect, useState } from 'react'
import SignupPage from './pages/SignupPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import { configured } from './lib/supabase.js'

// Öffentliche Anmeldung unter "/", Admin-Bereich unter "#admin".
const route = () => (window.location.hash === '#admin' ? 'admin' : 'signup')

export default function App() {
  const [page, setPage] = useState(route)

  useEffect(() => {
    const onHash = () => setPage(route())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (!configured) {
    return (
      <main className="wrap setup">
        <h1>Fast fertig</h1>
        <p>
          Die Verbindung zu Supabase fehlt. Lege <code>.env.local</code> nach dem Muster von{' '}
          <code>.env.example</code> an (lokal) bzw. trage <code>VITE_SUPABASE_URL</code> und{' '}
          <code>VITE_SUPABASE_KEY</code> als Repository-Variablen auf GitHub ein. Details im README.
        </p>
      </main>
    )
  }

  return page === 'admin' ? <AdminPage /> : <SignupPage />
}
