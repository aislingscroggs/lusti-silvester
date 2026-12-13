import { useEffect, useState } from 'react'
import { invitation as inv } from '../content/invitation.js'
import { drinksMenuUrl, register, signupIsOpen } from '../lib/api.js'
import fisch from '../assets/fisch.jpg'
import DitherCanvas from '../components/DitherCanvas.jsx'
import { MAX_GUESTS } from '../lib/registrations.js'

const EMPTY = { name: '', email: '', guests: [''], rules: false, website: '' }

export default function SignupPage() {
  const [open, setOpen] = useState(null) // null = lädt
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)
  const [drinks, setDrinks] = useState(null)

  useEffect(() => {
    signupIsOpen().then(setOpen, () => setOpen(true))
    drinksMenuUrl().then((u) => setDrinks(u?.startsWith('https://') ? u : null), () => {})
  }, [])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const setGuest = (i, v) => set('guests', form.guests.map((g, j) => (j === i ? v : g)))
  const addGuest = () => form.guests.length < MAX_GUESTS && set('guests', [...form.guests, ''])
  const removeGuest = (i) => set('guests', form.guests.filter((_, j) => j !== i))

  async function submit(e) {
    e.preventDefault()
    setError('')
    const name = form.name.trim().replace(/\s+/g, ' ')
    const email = form.email.trim()
    const guests = form.guests.map((g) => g.trim().replace(/\s+/g, ' ')).filter(Boolean)

    if (!/\S+\s+\S+/.test(name)) return setError('Bitte gib deinen vollständigen Namen an (Vor- und Nachname).')
    if (guests.some((g) => !/\S+\s+\S+/.test(g)))
      return setError('Bitte auch bei den Mitbringseln vollständige Namen angeben.')
    if (!form.rules) return setError('Bitte bestätige, dass du die Regeln gelesen hast.')

    setBusy(true)
    try {
      if (!form.website) await register({ name, email, guests }) // website = Spam-Falle
      setDone({ name, guests })
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="hero">
        <DitherCanvas className="dither" />
        <div className="wrap hero-in">
          <div className="topline">
            <span>{inv.presents}</span>
            <span className="datebox">{inv.date}</span>
          </div>
          <h1>{inv.heroTop}</h1>
          <p className="hero2">{inv.heroBottom}</p>
          <p className="subline">{inv.subline}</p>
          <div className="lineup">
            {inv.lineup.map((x) => (
              <span key={x.l}>
                <sup>{x.t}</sup>
                {x.l}
              </span>
            ))}
          </div>
          <p className="lead">{inv.intro}</p>
        </div>
      </header>

      <div className="ticker" aria-hidden="true">
        <div>
          {[0, 1].map((n) =>
            inv.ticker.map((t) => <span key={`${n}-${t}`}>{t} ✦</span>),
          )}
        </div>
      </div>

      <main className="wrap signup">
        <div className="info">
          <section>
            <h2>Programm</h2>
            <ol className="program">
              {inv.program.map((p) => (
                <li key={p.time + p.text}>
                  <b>{p.time}</b>
                  <span>{p.text}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2>Die Wohnungen</h2>
            <div className="floors">
              {inv.floors.map((f) => (
                <div key={f.name} className="floor">
                  <b>{f.name}</b>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>
            <p className="pill">{inv.barNote}</p>
          </section>

          {drinks && (
            <section>
              <h2>Getränkekarte</h2>
              <a className="btn pri drinks" href={drinks} target="_blank" rel="noreferrer">
                Getränkekarte öffnen (PDF)
              </a>
            </section>
          )}

          <section>
            <h2>Regeln</h2>
            <dl className="rules">
              {inv.rules.map((r) => (
                <div key={r.title}>
                  <dt>{r.title}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="formbox" id="anmeldung">
          {done ? (
            <div className="done">
              <h2>Danke, {done.name.split(' ')[0]}!</h2>
              <p>
                Deine Anmeldung{done.guests.length > 0 && ` mit ${done.guests.length} Mitbringsel${done.guests.length > 1 ? 'n' : ''}`} ist
                eingegangen. Du bekommst eine Bestätigung oder eine Absage per Mail.
              </p>
              <button onClick={() => setDone(null)}>Noch jemanden anmelden</button>
            </div>
          ) : open === false ? (
            <div className="done">
              <h2>Anmeldung geschlossen</h2>
              <p>Wir sind leider voll. Danke für dein Interesse!</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2>Anmeldung<span className="cur">_</span></h2>
              <label htmlFor="f-name">Vollständiger Name</label>
              <input id="f-name" type="text" autoComplete="name" required value={form.name} onChange={(e) => set('name', e.target.value)} />
              <p className="hint">Bitte vollständig, Fantasienamen gelten nicht :)</p>

              <label htmlFor="f-email">E-Mail</label>
              <input id="f-email" type="email" autoComplete="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />

              <fieldset>
                <legend>Ich würde gerne mitnehmen</legend>
                <p className="hint">Bis zu {MAX_GUESTS} Personen, vollständige Namen. Leer lassen, wenn du allein kommst.</p>
                {form.guests.map((g, i) => (
                  <div className="guest" key={i}>
                    <input type="text" aria-label={`Mitbringsel ${i + 1}`} placeholder={`Mitbringsel ${i + 1}`} value={g} onChange={(e) => setGuest(i, e.target.value)} />
                    {form.guests.length > 1 && (
                      <button type="button" aria-label={`Mitbringsel ${i + 1} entfernen`} onClick={() => removeGuest(i)}>
                        ×
                      </button>
                    )}
                  </div>
                ))}
                {form.guests.length < MAX_GUESTS && (
                  <button type="button" className="add" onClick={addGuest}>
                    + Weitere Person
                  </button>
                )}
              </fieldset>

              {/* Spam-Falle: für Menschen unsichtbar */}
              <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => set('website', e.target.value)} />

              <label className="check">
                <input type="checkbox" checked={form.rules} onChange={(e) => set('rules', e.target.checked)} />
                <span>Ich habe die Regeln gelesen und halte mich daran.</span>
              </label>

              {error && <p className="err" role="alert">{error}</p>}
              <button className="pri big" disabled={busy}>
                {busy ? 'Wird gesendet…' : 'Anmelden'}
              </button>
              <p className="hint">{inv.formNote}</p>
              <p className="hint">{inv.privacy}</p>
            </form>
          )}
        </aside>
      </main>

      <footer className="fish">
        <figure className="fishpic">
          <div className="duo">
            <img src={fisch} alt="Ein Fisch schaut skeptisch in die Kamera" width="480" height="496" loading="lazy" />
          </div>
          <figcaption>fig. 1 – der fisch schaut dich an</figcaption>
        </figure>
      </footer>
    </>
  )
}
