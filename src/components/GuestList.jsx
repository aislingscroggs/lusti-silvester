import { copyText } from './Toast.jsx'
import { acceptedGuests } from '../lib/registrations.js'

export default function GuestList({ list, toast }) {
  const guests = acceptedGuests(list)
  const text = guests.map((g) => g.name + (g.by ? ` (von ${g.by})` : '')).join('\n')
  return (
    <section>
      <div className="bar">
        <p className="grow note">
          {guests.length} Personen mit Zusage, alphabetisch. Zählt alle Anmeldungen, bei denen du
          Häkchen gesetzt hast – auch wenn die Mail noch nicht raus ist.
        </p>
        <button className="pri" onClick={() => copyText(text, toast)}>
          Liste kopieren
        </button>
      </div>
      <ul className="guests">
        {guests.map((g, i) => (
          <li key={i}>
            {g.name}
            <small>{g.by ? `Mitbringsel von ${g.by}` : 'angemeldet'}</small>
          </li>
        ))}
      </ul>
    </section>
  )
}
