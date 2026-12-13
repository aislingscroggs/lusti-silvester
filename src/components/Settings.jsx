import { useState } from 'react'
import { removeDrinksMenu, uploadDrinksMenu } from '../lib/api.js'
import { downloadFile, toCSV } from '../lib/registrations.js'
import { supabase } from '../lib/supabase.js'

export default function Settings({ list, email, signupOpen, onSignupOpen, drinksUrl, onDrinksUrl, toast }) {
  const signupUrl = window.location.href.replace(/#.*$/, '')
  const [busy, setBusy] = useState(false)
  const [armRemove, setArmRemove] = useState(false)

  async function upload(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      onDrinksUrl(await uploadDrinksMenu(file))
      toast('Getränkekarte hochgeladen')
    } catch (err) {
      toast(err.message || 'Hochladen fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!armRemove) {
      setArmRemove(true)
      setTimeout(() => setArmRemove(false), 4000)
      return
    }
    setArmRemove(false)
    setBusy(true)
    try {
      await removeDrinksMenu()
      onDrinksUrl(null)
      toast('Getränkekarte entfernt')
    } catch (err) {
      toast(err.message || 'Entfernen fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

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
        <h2>Getränkekarte</h2>
        {drinksUrl ? (
          <p>
            Auf der Anmeldeseite ist die Karte verlinkt:{' '}
            <a href={drinksUrl} target="_blank" rel="noreferrer">PDF ansehen</a>
          </p>
        ) : (
          <p>Noch keine Karte. Sobald du ein PDF hochlädst, erscheint es auf der Anmeldeseite.</p>
        )}
        <div className="acts">
          <label className={`btn${drinksUrl ? '' : ' pri'}`}>
            {busy ? 'Lädt…' : drinksUrl ? 'Neue Karte hochladen' : 'PDF hochladen'}
            <input type="file" accept="application/pdf,.pdf" onChange={upload} disabled={busy} />
          </label>
          {drinksUrl && (
            <button onClick={remove} disabled={busy}>
              {armRemove ? 'Wirklich entfernen?' : 'Entfernen'}
            </button>
          )}
        </div>
        <p className="note">Nur PDF, höchstens 10 MB.</p>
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
