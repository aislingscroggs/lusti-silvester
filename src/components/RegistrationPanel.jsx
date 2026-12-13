import { useEffect, useState } from 'react'
import SendButton from './SendButton.jsx'
import { copyText } from './Toast.jsx'
import { buildMail } from '../lib/mail.js'
import { MAX_GUESTS, STATUS_LABEL, occurrences, status } from '../lib/registrations.js'

export default function RegistrationPanel({ it, tpl, nameIndex, sender, onUpdate, onDelete, toast }) {
  const mail = buildMail(it, tpl)
  const st = status(it)
  const left = sender.pending[it.id]
  const busy = sender.busy[it.id]
  const locked = Boolean(left || busy)

  // Mailtext ist editierbar; bei Änderung der Häkchen/Vorlagen neu erzeugen.
  const [body, setBody] = useState(mail.body)
  const [armDelete, setArmDelete] = useState(false)
  useEffect(() => setBody(mail.body), [mail.body])

  const toggle = (k, on) => onUpdate({ sel: it.sel.map((v, i) => (i === k ? on : v)) })
  const setAll = (on) => onUpdate({ sel: it.sel.map(() => on) })

  const hints = (name, k) =>
    occurrences(nameIndex, name)
      .filter((x) => !(x.id === it.id && x.k === k))
      .map((x) => (x.k === 0 ? 'hat sich selbst angemeldet' : `auch bei ${x.by}`))

  const mailto = `mailto:${encodeURIComponent(it.email)}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(body)}`

  return (
    <>
      <h2>{it.name}</h2>
      <div className="note">
        {it.email}
        {it.ts && ` · ${it.ts}`}
      </div>
      {it.guests.length > MAX_GUESTS && (
        <p className="warn">Hat {it.guests.length} Mitbringsel eingetragen (erlaubt sind {MAX_GUESTS}).</p>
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
                  disabled={locked || (k > 0 && !it.sel[0])}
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
        <button onClick={() => setAll(true)} disabled={locked}>Alle zusagen</button>
        <button onClick={() => setAll(false)} disabled={locked}>Alle absagen</button>
      </div>

      <div className="sendbox">
        {it.sent ? (
          <p>
            <span className={`chip c-${st}`}>{STATUS_LABEL[st]} gesendet</span> {it.sentAt && `am ${it.sentAt}`}
          </p>
        ) : (
          <p className="note">
            Ein Klick schickt die {STATUS_LABEL[st]}-Mail an {it.email}. {left ? 'Du kannst noch abbrechen.' : ''}
          </p>
        )}
        <div className="acts">
          {!it.sent && (
            <SendButton
              status={st}
              left={left}
              busy={busy}
              onStart={() => sender.start(it.id, { subject: mail.subject, body })}
              onCancel={() => sender.cancel(it.id)}
            />
          )}
          {it.sent && (
            <button onClick={() => onUpdate({ sent: false, sentAt: '' })}>Wieder auf offen setzen</button>
          )}
        </div>
      </div>

      <details className="mail">
        <summary>Mailtext ansehen / anpassen</summary>
        <div className="row">
          <input type="text" readOnly value={mail.subject} aria-label="Betreff" />
          <button onClick={() => copyText(mail.subject, toast)}>Kopieren</button>
        </div>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} aria-label="Mailtext" disabled={locked} />
        <div className="acts">
          <button onClick={() => copyText(body, toast)}>Text kopieren</button>
          <a className="btn" href={mailto}>Im Mailprogramm öffnen</a>
          {!it.sent && (
            <button onClick={() => onUpdate({ sent: true, sentAt: new Date().toLocaleDateString('de-AT') })}>
              Selbst geschickt – als gesendet markieren
            </button>
          )}
        </div>
        <p className="note">Änderungen am Text werden beim Klick auf „senden“ übernommen.</p>
      </details>

      <button className="danger" onClick={() => (armDelete ? onDelete() : setArmDelete(true))}>
        {armDelete ? 'Wirklich löschen? Nochmal klicken' : 'Anmeldung löschen'}
      </button>
    </>
  )
}
