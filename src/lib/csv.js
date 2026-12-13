// CSV-Export (Google Forms, Tally, Excel …) einlesen und in Anmeldungen umwandeln.

export function parseCSV(text) {
  const t = text.replace(/^﻿/, '')
  const head = t.split('\n')[0]
  const count = (ch) => head.split(ch).length - 1
  const delim = count(';') > count(',') ? ';' : head.includes('\t') ? '\t' : ','

  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (quoted) {
      if (c === '"') {
        if (t[i + 1] === '"') { field += '"'; i++ } else quoted = false
      } else field += c
    } else if (c === '"') quoted = true
    else if (c === delim) { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((x) => x.trim()))
}

const GUEST_RE = /mitbring|begleit|person|gast|gäste|mitnehm|plus/

// Mehrere Namen in einem Feld: pro Zeile, mit ; , "und" oder "&" getrennt.
const splitNames = (v) =>
  v
    .split(/\r?\n|;|,| und | & /)
    .map((s) => s.replace(/^[\s\-–•*\d.)]+/, '').trim())
    .filter((s) => s.length > 1)

export function toRecords(rows) {
  if (rows.length < 2) throw new Error('Keine Datenzeilen gefunden.')
  const h = rows[0].map((x) => x.toLowerCase())

  let iTs = h.findIndex((x) => /zeitstempel|timestamp|datum|zeit|date|submitted/.test(x))
  let iMail = h.findIndex((x) => /mail/.test(x))
  let iName = h.findIndex((x, i) => /name/.test(x) && !GUEST_RE.test(x) && i !== iMail)
  let guestCols = h
    .map((x, i) => (GUEST_RE.test(x) && ![iName, iMail, iTs].includes(i) ? i : -1))
    .filter((i) => i >= 0)

  // Spalten nicht erkannt: nach Position (Zeitstempel?, Name, Mail, Rest = Mitbringsel)
  if (iName < 0 || iMail < 0) {
    const off = iTs === 0 ? 1 : 0
    iName = off
    iMail = off + 1
    guestCols = h.map((_, i) => i).filter((i) => i > off + 1)
  }

  return rows
    .slice(1)
    .map((r) => ({
      ts: iTs >= 0 ? (r[iTs] || '').trim() : '',
      name: (r[iName] || '').trim().replace(/\s+/g, ' '),
      email: (r[iMail] || '').trim(),
      guests: guestCols.flatMap((i) => splitNames(r[i] || '')),
    }))
    .filter((r) => r.name || r.email)
}
