// Alle Datenbank-Zugriffe an einem Ort.
import { supabase } from './supabase.js'

const fmt = (iso) =>
  iso
    ? new Date(iso).toLocaleString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : ''

// Datenbank-Zeile -> Objekt für die Oberfläche
export function fromRow(r) {
  const guests = r.guests || []
  const sel = Array.isArray(r.sel) && r.sel.length === guests.length + 1 ? r.sel : [true, ...guests.map(() => true)]
  const checked = Array.isArray(r.checked) && r.checked.length === guests.length + 1 ? r.checked : [false, ...guests.map(() => false)]
  return {
    id: r.id,
    createdAt: r.created_at,
    ts: fmt(r.created_at),
    name: r.name,
    email: r.email,
    guests,
    sel,
    checked,
    sent: r.sent,
    sentAt: r.sent_at ? fmt(r.sent_at).split(',')[0] : '',
  }
}

const check = ({ data, error }) => {
  if (error) throw error
  return data
}

/* ---- öffentlich ---- */

export async function signupIsOpen() {
  return check(await supabase.rpc('signup_is_open'))
}

export async function drinksMenuUrl() {
  return check(await supabase.rpc('drinks_menu_url'))
}

export async function register({ name, email, guests }) {
  // Ohne .select(): Gäste dürfen nichts zurücklesen.
  const { error } = await supabase.from('registrations').insert({ name, email, guests })
  if (error?.code === '23505') throw new Error('Diese E-Mail-Adresse ist schon angemeldet.')
  if (error?.code === '42501') throw new Error('Die Anmeldung ist leider schon geschlossen.')
  if (error?.code === '23514') throw new Error('Bitte prüfe deine Angaben (vollständiger Name, gültige E-Mail, höchstens 5 Mitbringsel).')
  if (error) throw new Error('Das hat nicht geklappt. Bitte versuch es später nochmal.')
}

/* ---- Admin ---- */

export async function listRegistrations() {
  const rows = check(await supabase.from('registrations').select('*').order('created_at'))
  return rows.map(fromRow)
}

export async function updateRegistration(id, patch) {
  const row = {}
  if ('sel' in patch) row.sel = patch.sel
  if ('checked' in patch) row.checked = patch.checked
  if ('sent' in patch) {
    row.sent = patch.sent
    row.sent_at = patch.sent ? new Date().toISOString() : null
  }
  check(await supabase.from('registrations').update(row).eq('id', id))
}

export async function deleteRegistration(id) {
  check(await supabase.from('registrations').delete().eq('id', id))
}

// Mail über die Edge Function verschicken; sie markiert die Anmeldung auch als gesendet.
export async function sendDecision(id, subject, body) {
  const { data, error } = await supabase.functions.invoke('send-decision', { body: { id, subject, body } })
  if (error) {
    let msg = error.message
    try {
      msg = (await error.context.json()).error || msg
    } catch {}
    if (/Failed to send a request|not found|404/i.test(msg)) msg = 'Mailversand ist noch nicht eingerichtet (README: Mailversand).'
    throw new Error(msg)
  }
  return data
}

export async function getSettings() {
  return check(await supabase.from('settings').select('*').eq('id', 1).single())
}

export async function updateSettings(patch) {
  check(await supabase.from('settings').update(patch).eq('id', 1))
}

// Getränkekarte: immer unter demselben Namen speichern, Link mit Version gegen alten Cache
const DRINKS_PATH = 'getraenkekarte.pdf'

export async function uploadDrinksMenu(file) {
  if (file.type !== 'application/pdf') throw new Error('Bitte eine PDF-Datei wählen.')
  if (file.size > 10 * 1024 * 1024) throw new Error('Die Datei ist größer als 10 MB.')
  const files = supabase.storage.from('files')
  check(await files.upload(DRINKS_PATH, file, { upsert: true, contentType: 'application/pdf', cacheControl: '60' }))
  const url = `${files.getPublicUrl(DRINKS_PATH).data.publicUrl}?v=${Date.now()}`
  await updateSettings({ drinks_url: url })
  return url
}

export async function removeDrinksMenu() {
  check(await supabase.storage.from('files').remove([DRINKS_PATH]))
  await updateSettings({ drinks_url: null })
}

export async function isAdmin() {
  return check(await supabase.rpc('is_admin')) === true
}

// Live-Änderungen: callback({type:'INSERT'|'UPDATE'|'DELETE', item?, id})
export function subscribe(callback) {
  const ch = supabase
    .channel('registrations')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'registrations' }, (p) => {
      if (p.eventType === 'DELETE') callback({ type: 'DELETE', id: p.old.id })
      else callback({ type: p.eventType, item: fromRow(p.new) })
    })
    .subscribe()
  return () => supabase.removeChannel(ch)
}
