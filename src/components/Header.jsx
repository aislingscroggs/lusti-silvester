export default function Header({ list, signupOpen }) {
  const people = list.reduce((s, it) => s + 1 + it.guests.length, 0)
  const accepted = list.reduce(
    (s, it) => s + (it.sel[0] ? 1 + it.sel.slice(1).filter(Boolean).length : 0),
    0,
  )
  const open = list.filter((it) => !it.sent).length
  const stats = [
    [list.length, 'Anmeldungen'],
    [people, 'Personen eingetragen'],
    [accepted, 'Personen zugesagt'],
    [open, 'Mails offen'],
  ]
  return (
    <header className="admin">
      <div className="wrap">
        <h1>Silvester in der Lusti</h1>
        <p>Admin · Anmeldung {signupOpen ? 'offen' : 'geschlossen'} · <a href="#">Zur Anmeldeseite</a></p>
        <div className="stats">
          {stats.map(([n, l]) => (
            <div key={l}>
              <b>{n}</b>
              <span>{l}</span>
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}
