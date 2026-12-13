import { useMemo, useState } from 'react'
import RegistrationPanel from './RegistrationPanel.jsx'
import { MAX_GUESTS, STATUS_LABEL, buildNameIndex, occurrences, status } from '../lib/registrations.js'

const FILTERS = [
  ['open', 'Offen'],
  ['sent', 'Gesendet'],
  ['all', 'Alle'],
]

export default function Registrations({ list, tpl, onUpdate, onDelete, toast }) {
  const [filter, setFilter] = useState('open')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const nameIndex = useMemo(() => buildNameIndex(list), [list])

  const q = query.trim().toLowerCase()
  const visible = list.filter(
    (it) =>
      (filter === 'all' || (filter === 'sent') === it.sent) &&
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
            <p className="note">{list.length ? 'Keine Anmeldungen in dieser Ansicht.' : 'Noch keine Anmeldungen. Neue erscheinen hier automatisch.'}</p>
          )}
          {visible.map((it) => {
            const st = it.sent ? status(it) : 'open'
            const dup = [it.name, ...it.guests].some((n) => occurrences(nameIndex, n).length > 1)
            return (
              <button
                key={it.id}
                className={`item${current?.id === it.id ? ' sel' : ''}`}
                onClick={() => pick(it.id)}
              >
                <span className="t">
                  <span className="n">{it.name || '(ohne Namen)'}</span>
                  <span className={`chip c-${st}`}>
                    {it.sent ? `${STATUS_LABEL[st]} gesendet` : 'offen'}
                  </span>
                </span>
                <span className="note">
                  {it.guests.length ? `+ ${it.guests.length} Mitbringsel` : 'kommt allein'}
                  {it.ts && ` · ${it.ts}`}
                </span>
                {dup && <span className="warn"> · Name doppelt</span>}
                {it.guests.length > MAX_GUESTS && <span className="warn"> · mehr als {MAX_GUESTS}</span>}
              </button>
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
