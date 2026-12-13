import { useMemo, useState } from 'react'
import QrScanner from './QrScanner.jsx'
import { STATUS_LABEL, admittedIdx, checkinStats, parseTicket, status } from '../lib/registrations.js'

export default function CheckIn({ list, onUpdate }) {
  const [scanning, setScanning] = useState(false)
  const [found, setFound] = useState(null) // { id } oder { unknown: text }
  const [query, setQuery] = useState('')
  const stats = checkinStats(list)

  const onScan = (text) => {
    const id = parseTicket(text)
    setScanning(false)
    navigator.vibrate?.(80)
    setFound(id && list.some((x) => x.id === id) ? { id } : { unknown: text })
  }

  const q = query.trim().toLowerCase()
  const matches = useMemo(
    () => (q.length < 2 ? [] : list.filter((it) => [it.name, ...it.guests].join(' ').toLowerCase().includes(q)).slice(0, 8)),
    [list, q],
  )

  const it = found?.id ? list.find((x) => x.id === found.id) : null

  return (
    <section className="checkin">
      <div className="ci-top">
        <div className="ci-count">
          <b>{stats.inside}</b> / {stats.admitted} drinnen
        </div>
        {scanning ? (
          <button onClick={() => setScanning(false)}>Kamera aus</button>
        ) : (
          <button className="pri big" onClick={() => { setFound(null); setScanning(true) }}>
            QR-Code scannen
          </button>
        )}
      </div>

      {scanning && <QrScanner onResult={onScan} />}

      {found?.unknown !== undefined && (
        <div className="ci-card bad">
          <h2>Unbekannter Code</h2>
          <p>Dieser QR-Code gehört zu keiner Anmeldung.</p>
        </div>
      )}

      {it && <Ticket it={it} onUpdate={(patch) => onUpdate(it.id, patch)} />}

      <div className="ci-search">
        <label htmlFor="ci-q">Ohne QR-Code? Name suchen</label>
        <input id="ci-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name" />
        {matches.map((m) => (
          <button key={m.id} className="ci-hit" onClick={() => { setFound({ id: m.id }); setQuery(''); setScanning(false) }}>
            {m.name}
            {m.guests.length > 0 && <small> + {m.guests.length}</small>}
          </button>
        ))}
      </div>
    </section>
  )
}

function Ticket({ it, onUpdate }) {
  const st = status(it)
  const people = [it.name, ...it.guests]
  const ok = admittedIdx(it)
  const allIn = ok.length > 0 && ok.every((k) => it.checked[k])
  const setChecked = (k, on) => onUpdate({ checked: it.checked.map((v, i) => (i === k ? on : v)) })
  const checkAll = () => onUpdate({ checked: it.checked.map((v, i) => (ok.includes(i) ? true : v)) })

  return (
    <div className={`ci-card ${st === 'no' ? 'bad' : allIn ? 'done' : 'good'}`}>
      <h2>{st === 'no' ? 'Kein Einlass' : allIn ? 'Alle drinnen' : 'Gültig'}</h2>
      <p className="ci-name">{it.name}</p>
      {!it.sent && <p className="warn">Achtung: Bestätigung wurde noch nicht verschickt.</p>}
      {st === 'no' ? (
        <p>Diese Anmeldung wurde abgesagt.</p>
      ) : (
        <>
          <ul className="ci-people">
            {people.map((p, k) =>
              ok.includes(k) ? (
                <li key={k}>
                  <button className={it.checked[k] ? 'on' : ''} onClick={() => setChecked(k, !it.checked[k])}>
                    {it.checked[k] ? '✓ drinnen' : 'Einlassen'}
                  </button>
                  <span>{p}</span>
                </li>
              ) : (
                <li key={k} className="no">
                  <span className="chip c-no">nicht zugesagt</span>
                  <span>{p}</span>
                </li>
              ),
            )}
          </ul>
          {!allIn && ok.length > 1 && (
            <button className="pri" onClick={checkAll}>Alle {ok.length} einlassen</button>
          )}
          <p className="note">{STATUS_LABEL[st]} · {ok.length} {ok.length === 1 ? 'Person' : 'Personen'} zugesagt</p>
        </>
      )}
    </div>
  )
}
