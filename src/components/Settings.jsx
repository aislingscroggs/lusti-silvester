import { downloadFile, toCSV } from '../lib/registrations.js'
import { supabase } from '../lib/supabase.js'

export default function Settings({ list, email, signupOpen, onSignupOpen }) {
  const signupUrl = window.location.href.replace(/#.*$/, '')
  return (
    <section className="settings">
      <div className="card">
        <h2>Anmeldung</h2>
        <p>
          Die Anmeldung ist gerade <b className={signupOpen ? 'c-yes' : 'c-no'}>{signupOpen ? 'offen' : 'geschlossen'}</b>.
          {signupOpen ? ' Gäste können sich eintragen.' : ' Gäste sehen den Hinweis „Anmeldung geschlossen“.'}
        </p>
        <button className={signupOpen ? '' : 'pri'} onClick={() => onSignupOpen(!signupOpen)}>
          {signupOpen ? 'Anmeldung schließen' : 'Anmeldung öffnen'}
        </button>
        <p className="note">
          Link für die Gäste: <a href={signupUrl}>{signupUrl}</a>
        </p>
      </div>

      <div className="card">
        <h2>Export</h2>
        <p>Alle Anmeldungen mit Status als CSV, z.B. als Sicherung oder für Excel.</p>
        <button onClick={() => downloadFile(`lusti-anmeldungen-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(list), 'text/csv;charset=utf-8')}>
          CSV herunterladen
        </button>
      </div>

      <div className="card">
        <h2>Konto</h2>
        <p>Angemeldet als {email}.</p>
        <button onClick={() => supabase.auth.signOut()}>Abmelden</button>
      </div>
    </section>
  )
}
