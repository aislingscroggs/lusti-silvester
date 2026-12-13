import { DEFAULT_TEMPLATES, TEMPLATE_FIELDS } from '../lib/mail.js'

export default function Templates({ tpl, onChange, toast }) {
  return (
    <section>
      <p className="note">
        Platzhalter: <code>{'{vorname}'}</code> <code>{'{name}'}</code> <code>{'{zugesagt}'}</code>{' '}
        (Zeile mit den Mitbringseln, die kommen dürfen) <code>{'{abgesagt}'}</code> (wer leider nicht
        kann). Änderungen werden automatisch gespeichert.
      </p>
      <div className="tpl">
        {TEMPLATE_FIELDS.map(([k, label, multiline]) => (
          <div key={k}>
            <label htmlFor={`tp-${k}`}>{label}</label>
            {multiline ? (
              <textarea id={`tp-${k}`} value={tpl[k]} onChange={(e) => onChange({ ...tpl, [k]: e.target.value })} />
            ) : (
              <input type="text" id={`tp-${k}`} value={tpl[k]} onChange={(e) => onChange({ ...tpl, [k]: e.target.value })} />
            )}
          </div>
        ))}
        <div>
          <button
            onClick={() => {
              onChange({ ...DEFAULT_TEMPLATES })
              toast('Vorlagen zurückgesetzt')
            }}
          >
            Vorlagen zurücksetzen
          </button>
        </div>
      </div>
    </section>
  )
}
