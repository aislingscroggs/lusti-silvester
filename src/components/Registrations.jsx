import { useMemo, useState } from 'react'
import RegistrationPanel from './RegistrationPanel.jsx'
import SendButton from './SendButton.jsx'
import { usePendingSend } from './usePendingSend.js'
import { sendDecision } from '../lib/api.js'
import { buildMail } from '../lib/mail.js'
import { MAX_GUESTS, STATUS_LABEL, buildNameIndex, occurrences, status } from '../lib/registrations.js'

const FILTERS = [
  ['open', 'Offen'],
  ['sent', 'Gesendet'],
  ['all', 'Alle'],
]

export default function Registrations({ list, tpl, onUpdate, onSent, onDelete, toast }) {
  const [filter, setFilter] = useState('open')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const nameIndex = useMemo(() => buildNameIndex(list), [list])

  // Versand mit Abbrech-Countdown; payload = {subject, body} oder leer (Standardtext)
  const sender = usePendingSend(async (id, payload) => {
    const it = list.find((x) => x.id === id)
    if (!it) return
    const mail = payload || buildMail(it, tpl)
    try {
      const res = await sendDecision(id, mail.subject, mail.body)
      onSent(id, res?.sent_at)
      toast(`Mail an ${it.name.split(' ')[0]} gesendet`)
    } catch (e) {
      toast(e.message || 'Senden fehlgeschlagen')
    }
  })

  const q = query.trim().toLowerCase()
  const visible = list.filter(
    (it) =>
      (filter === 'all' || (filter === 'sent') === it.sent || sender.pending[it.id] || sender.busy[it.id]) &&
      (!q || [it.name, it.email, ...it.guests].join(' ').toLowerCase().includes(q)),
  )
  const current = visible.find((it) => it.id === selected) || visible[0] || null

  const pick = (id) => {
    setSelected(id)
    if (window.innerWidth < 860)
      requestAnimationFrame(() => document.getElementById('panel')?.scrollIntoView({ block: 'start' }))
  }

  return (
    <section>
      <div className="bar">
        <input
          className="grow"
          type="search"
          placeholder="Name oder E-Mail suchen"
          aria-label="Suchen"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {FILTERS.map(([k, label]) => (
          <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid">
        <div className="list">
          {visible.length === 0 && (
            <p className="note">
              {list.length ? 'Keine Anmeldungen in dieser Ansicht.' : 'Noch keine Anmeldungen. Neue erscheinen hier automatisch.'}
            </p>
          )}
          {visible.map((it) => {
            const st = status(it)
            const dup = [it.name, ...it.guests].some((n) => occurrences(nameIndex, n).length > 1)
            return (
              <div key={it.id} className={`item${current?.id === it.id ? ' sel' : ''}`}>
                <button className="pick" onClick={() => pick(it.id)}>
                  <span className="t">
                    <span className="n">{it.name || '(ohne Namen)'}</span>
                    {it.sent && <span className={`chip c-${st}`}>{STATUS_LABEL[st]} gesendet</span>}
                  </span>
                  <span className="note">
                    {it.guests.length ? `+ ${it.guests.length} Mitbringsel` : 'kommt allein'}
                    {it.ts && ` · ${it.ts}`}
                  </span>
                  {dup && <span className="warn"> · Name doppelt</span>}
                  {it.guests.length > MAX_GUESTS && <span className="warn"> · mehr als {MAX_GUESTS}</span>}
                </button>
                {!it.sent && (
                  <SendButton
                    compact
                    status={st}
                    left={sender.pending[it.id]}
                    busy={sender.busy[it.id]}
                    onStart={() => sender.start(it.id)}
                    onCancel={() => sender.cancel(it.id)}
                  />
                )}
              </div>
            )
          })}
        </div>
        <div className="panel" id="panel">
          {current ? (
            <RegistrationPanel
              key={current.id}
              it={current}
              tpl={tpl}
              nameIndex={nameIndex}
              sender={sender}
              onUpdate={(patch) => onUpdate(current.id, patch)}
              onDelete={() => onDelete(current.id)}
              toast={toast}
            />
          ) : (
            <p className="note">Wähle links eine Anmeldung aus.</p>
          )}
        </div>
      </div>
    </section>
  )
}
