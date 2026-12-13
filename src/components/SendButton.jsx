import { STATUS_LABEL } from '../lib/registrations.js'

// Ein Button für Senden / Abbrechen / Wird gesendet.
export default function SendButton({ status, left, busy, onStart, onCancel, compact }) {
  if (busy) return <button className="send busy" disabled>Sendet…</button>
  if (left)
    return (
      <button className="send wait" onClick={onCancel}>
        Abbrechen ({left})
      </button>
    )
  const label = compact ? { yes: '✓ Zusagen', part: '◐ Teilweise', no: '✕ Absagen' }[status] : `${STATUS_LABEL[status]} senden`
  return (
    <button className={`send s-${status}`} onClick={onStart}>
      {label}
    </button>
  )
}
