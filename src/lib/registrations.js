// Status, Dubletten, Gästeliste und CSV-Export – reine Logik ohne Datenbank.

export const MAX_GUESTS = 5

export function status(it) {
  if (!it.sel[0]) return 'no'
  return it.sel.slice(1).every(Boolean) ? 'yes' : 'part'
}

export const STATUS_LABEL = { yes: 'Zusage', part: 'Teilweise', no: 'Absage' }

const norm = (n) => n.toLowerCase().replace(/\s+/g, ' ').trim()

// Name -> alle Stellen, an denen er vorkommt (für "auch bei …"-Hinweise).
export function buildNameIndex(list) {
  const m = {}
  list.forEach((it) => {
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

// Einlass: wer darf rein, wer ist schon da
export const admittedIdx = (it) => (it.sel[0] ? it.sel.map((v, k) => (v ? k : -1)).filter((k) => k >= 0) : [])

export function checkinStats(list) {
  let admitted = 0, inside = 0
  list.forEach((it) => {
    admittedIdx(it).forEach((k) => {
      admitted++
      if (it.checked[k]) inside++
    })
  })
  return { admitted, inside }
}

export const parseTicket = (text) => {
  const m = /^LUSTI:([0-9a-f-]{36})$/i.exec(String(text).trim())
  return m ? m[1].toLowerCase() : null
}

export function toCSV(list) {
  const q = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
  const head = ['Angemeldet am', 'Name', 'E-Mail', 'Status', 'Mail gesendet', 'Mitbringsel zugesagt', 'Mitbringsel abgesagt']
  const rows = list.map((it) => [
    it.ts,
    it.name,
    it.email,
    STATUS_LABEL[status(it)],
    it.sent ? it.sentAt || 'ja' : 'nein',
    it.guests.filter((_, k) => it.sel[0] && it.sel[k + 1]).join(', '),
    it.guests.filter((_, k) => !(it.sel[0] && it.sel[k + 1])).join(', '),
  ])
  return [head, ...rows].map((r) => r.map(q).join(';')).join('\n')
}

export function downloadFile(name, text, type) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['﻿' + text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
