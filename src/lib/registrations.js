// Anmeldungen: IDs, Zusammenführen bei erneutem Import, Status, Dubletten.

const hash = (s) => {
  let h = 5381
  for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0
  return (h >>> 0).toString(36)
}

export const makeId = (r) => hash(`${r.email}|${r.name}|${r.ts}`.toLowerCase())

export const newItem = (r, order) => ({
  id: makeId(r),
  ...r,
  sel: [true, ...r.guests.map(() => true)], // sel[0] = Anmelder:in, sel[1..] = Mitbringsel
  sent: false,
  sentAt: '',
  order,
})

// Neue Zeilen in bestehende Anmeldungen einfügen; Häkchen bleiben erhalten.
export function mergeRecords(items, records) {
  const next = { ...items }
  let added = 0, changed = 0
  const start = Object.keys(items).length
  records.forEach((r, i) => {
    const id = makeId(r)
    const old = next[id]
    if (!old) {
      next[id] = newItem(r, start + i)
      added++
    } else if (JSON.stringify(old.guests) !== JSON.stringify(r.guests)) {
      const sel = [
        old.sel[0],
        ...r.guests.map((g) => {
          const k = old.guests.indexOf(g)
          return k >= 0 ? old.sel[k + 1] : true
        }),
      ]
      next[id] = { ...old, guests: r.guests, sel }
      changed++
    }
  })
  return { items: next, added, changed }
}

export function status(it) {
  if (!it.sel[0]) return 'no'
  return it.sel.slice(1).every(Boolean) ? 'yes' : 'part'
}

export const STATUS_LABEL = { yes: 'Zusage', part: 'Teilweise', no: 'Absage' }

export const MAX_GUESTS = 5

const norm = (n) => n.toLowerCase().replace(/\s+/g, ' ').trim()

// Name -> alle Stellen, an denen er vorkommt (für "auch bei …"-Hinweise).
export function buildNameIndex(items) {
  const m = {}
  Object.values(items).forEach((it) => {
    ;[it.name, ...it.guests].forEach((n, k) => {
      ;(m[norm(n)] ||= []).push({ id: it.id, k, by: it.name })
    })
  })
  return m
}

export const occurrences = (index, name) => index[norm(name)] || []

export function acceptedGuests(list) {
  const out = []
  list.forEach((it) => {
    if (!it.sel[0]) return
    out.push({ name: it.name, by: '' })
    it.guests.forEach((g, k) => it.sel[k + 1] && out.push({ name: g, by: it.name }))
  })
  return out.sort((a, b) => a.name.localeCompare(b.name, 'de'))
}

export const todayDe = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`
}
