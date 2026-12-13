import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function Login({ notAdmin, email: sessionEmail, error: adminError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Login fehlgeschlagen. E-Mail oder Passwort stimmt nicht.')
    setBusy(false)
  }

  return (
    <main className="wrap login">
      <form onSubmit={submit} className="formbox">
        <h2>Admin-Login</h2>
        {notAdmin ? (
          <>
            {adminError ? (
              <p className="err">Admin-Prüfung fehlgeschlagen: {adminError}</p>
            ) : (
              <p className="err">Das Konto {sessionEmail} ist kein Admin. Siehe README: „Admin festlegen“.</p>
            )}
            <button type="button" onClick={() => supabase.auth.signOut()}>Abmelden</button>
          </>
        ) : (
          <>
            <label htmlFor="l-email">E-Mail</label>
            <input id="l-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="l-pw">Passwort</label>
            <input id="l-pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="err" role="alert">{error}</p>}
            <button className="pri big" disabled={busy}>{busy ? 'Anmelden…' : 'Anmelden'}</button>
          </>
        )}
        <p className="hint"><a href="#">Zur Anmeldeseite</a></p>
      </form>
    </main>
  )
}
