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
  return {
    id: r.id,
    createdAt: r.created_at,
    ts: fmt(r.created_at),
    name: r.name,
    email: r.email,
    guests,
    sel,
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
  if ('sent' in patch) {
    row.sent = patch.sent
    row.sent_at = patch.sent ? new Date().toISOString() : null
  }
  check(await supabase.from('registrations').update(row).eq('id', id))
}

export async function deleteRegistration(id) {
  check(await supabase.from('registrations').delete().eq('id', id))
}

export async function getSettings() {
  return check(await supabase.from('settings').select('signup_open, templates').eq('id', 1).single())
}

export async function updateSettings(patch) {
  check(await supabase.from('settings').update(patch).eq('id', 1))
}

export async function isAdmin(userId) {
  const rows = check(await supabase.from('admins').select('user_id').eq('user_id', userId))
  return rows.length > 0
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
