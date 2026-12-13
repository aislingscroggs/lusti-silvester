// Alles bleibt im Browser (localStorage). Nichts wird an einen Server geschickt.
import { DEFAULT_TEMPLATES } from './mail.js'

const KEY = 'lusti-silvester-v1'

export function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (v && v.items) return { items: v.items, tpl: { ...DEFAULT_TEMPLATES, ...v.tpl } }
  } catch {}
  return null
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ items: state.items, tpl: state.tpl }))
    return true
  } catch {
    return false
  }
}

export function downloadBackup(state) {
  const blob = new Blob([JSON.stringify({ items: state.items, tpl: state.tpl }, null, 2)], {
    type: 'application/json',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `lusti-anmeldungen-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function parseBackup(text) {
  const v = JSON.parse(text)
  if (!v || typeof v.items !== 'object') throw new Error('Das ist keine Backup-Datei dieses Tools.')
  return { items: v.items, tpl: { ...DEFAULT_TEMPLATES, ...v.tpl } }
}
