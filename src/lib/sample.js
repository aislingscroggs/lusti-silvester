// Beispieldaten, nur solange noch nichts importiert wurde. Werden nie gespeichert.
import { newItem } from './registrations.js'

const ROWS = [
  { ts: '02.12.2026 18:04', name: 'Tobias Wagner', email: 'tobi.wagner@example.at', guests: ['Lena Huber', 'Max Gruber', 'Sophie Berger'] },
  { ts: '03.12.2026 09:12', name: 'Miriam Koller', email: 'miri.k@example.at', guests: ['Jonas Leitner'] },
  { ts: '03.12.2026 21:40', name: 'Felix Steiner', email: 'felix.steiner@example.at', guests: [] },
  { ts: '05.12.2026 13:27', name: 'Anna Pichler', email: 'anna.pichler@example.at', guests: ['Lena Huber', 'Paul Moser', 'Kathi Mayr', 'David Hofer', 'Eva Bauer', 'Nico Wolf'] },
  { ts: '07.12.2026 11:02', name: 'Julia Eder', email: 'julia.eder@example.at', guests: ['Simon Fuchs', 'Hannah Schmid'] },
]

export function sampleItems() {
  const list = ROWS.map(newItem)
  list[2] = { ...list[2], sent: true, sentAt: '08.12.2026' }
  list[3] = { ...list[3], sel: [true, true, true, true, false, false, false] }
  return Object.fromEntries(list.map((it) => [it.id, it]))
}
