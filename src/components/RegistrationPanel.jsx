import { useEffect, useState } from 'react'
import { copyText } from './Toast.jsx'
import { buildMail } from '../lib/mail.js'
import { MAX_GUESTS, STATUS_LABEL, occurrences, status } from '../lib/registrations.js'

export default function RegistrationPanel({ it, tpl, nameIndex, onUpdate, onDelete, toast }) {
  const mail = buildMail(it, tpl)
  const st = status(it)

  // Mailtext ist editierbar; bei Änderung der Häkchen/Vorlagen neu erzeugen.
  const [body, setBody] = useState(mail.body)
  const [armDelete, setArmDelete] = useState(false)
  useEffect(() => setBody(mail.body), [mail.body])

  const toggle = (k, on) => onUpdate({ sel: it.sel.map((v, i) => (i === k ? on : v)) })
  const setAll = (on) => onUpdate({ sel: it.sel.map(() => on) })
  const toggleSent = () => {
    onUpdate({ sent: !it.sent, sentAt: it.sent ? '' : new Date().toLocaleDateString('de-AT') })
    toast(it.sent ? 'Wieder offen' : 'Als gesendet markiert')
  }

  const hints = (name, k) =>
    occurrences(nameIndex, name)
      .filter((x) => !(x.id === it.id && x.k === k))
      .map((x) => (x.k === 0 ? 'hat sich selbst angemeldet' : `auch bei ${x.by}`))

  const mailto = `mailto:${encodeURIComponent(it.email)}?subject=${encodeURIComponent(
    mail.subject,
  )}&body=${encodeURIComponent(body)}`

  return (
    <>
      <h2>{it.name}</h2>
      <div className="note">
        {it.email}
        {it.ts && ` · ${it.ts}`}
      </div>
      {it.guests.length > MAX_GUESTS && (
        <p className="warn">
          Hat {it.guests.length} Mitbringsel eingetragen (erlaubt sind {MAX_GUESTS}).
        </p>
      )}

      <ul className="ppl">
        {[it.name, ...it.guests].map((name, k) => {
          const h = hints(name, k)
          return (
            <li key={k}>
              <label>
                <input
                  type="checkbox"
                  checked={it.sel[k]}
                  disabled={k > 0 && !it.sel[0]}
                  onChange={(e) => toggle(k, e.target.checked)}
                />
                <span>
                  {name} {k === 0 && <small>(angemeldet)</small>}
                  {h.length > 0 && (
                    <>
                      <br />
                      <span className="warn">{h.join(', ')}</span>
                    </>
                  )}
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      <div className="acts">
        <button onClick={() => setAll(true)}>Alle zusagen</button>
        <button onClick={() => setAll(false)}>Alle absagen</button>
        <span className={`chip c-${st}`} style={{ alignSelf: 'center' }}>
          {STATUS_LABEL[st]}
        </span>
      </div>

      <div className="mail">
        <div className="row">
          <input type="text" readOnly value={it.email} aria-label="Empfänger" />
          <button onClick={() => copyText(it.email, toast)}>Kopieren</button>
        </div>
        <div className="row">
          <input type="text" readOnly value={mail.subject} aria-label="Betreff" />
          <button onClick={() => copyText(mail.subject, toast)}>Kopieren</button>
        </div>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} aria-label="Mailtext" />
        <div className="acts">
          <button className="pri" onClick={() => copyText(body, toast)}>
            Mailtext kopieren
          </button>
          <a className="btn" href={mailto}>
            Im Mailprogramm öffnen
          </a>
          <button onClick={toggleSent}>
            {it.sent ? 'Wieder auf offen setzen' : 'Als gesendet markieren'}
          </button>
        </div>
        <p className="note">
          {it.sent && it.sentAt && `Gesendet am ${it.sentAt}. `}
          Du kannst den Text vor dem Kopieren noch anpassen.
        </p>
        <button className="danger" onClick={() => (armDelete ? onDelete() : setArmDelete(true))}>
          {armDelete ? 'Wirklich löschen? Nochmal klicken' : 'Anmeldung löschen'}
        </button>
      </div>
    </>
  )
}
