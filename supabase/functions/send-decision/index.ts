// Admin klickt "Zusage senden": prüft Admin-Rechte, schickt die Mail an die
// E-Mail-Adresse der Anmeldung (nie an eine frei gewählte Adresse) und markiert sie als gesendet.
import { cors, json, serviceClient } from '../_shared/http.ts'
import { sendMail } from '../_shared/mail.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const db = serviceClient()

    // Wer ruft auf? Muss eingeloggt und Admin sein.
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
    const { data: u } = await db.auth.getUser(token)
    if (!u?.user) return json({ error: 'Nicht eingeloggt' }, 401)
    const { data: adm, error: aErr } = await db.from('admins').select('user_id').eq('user_id', u.user.id).maybeSingle()
    if (aErr) throw new Error(`Admins lesen: ${aErr.message}`)
    if (!adm) return json({ error: 'Kein Admin' }, 403)

    const { id, subject, body } = await req.json()
    if (typeof id !== 'string' || typeof subject !== 'string' || typeof body !== 'string')
      return json({ error: 'Ungültige Anfrage' }, 400)
    if (subject.length > 300 || body.length > 20000) return json({ error: 'Text zu lang' }, 400)

    const { data: reg, error } = await db.from('registrations').select('id, email').eq('id', id).single()
    if (error || !reg) return json({ error: 'Anmeldung nicht gefunden' }, 404)

    await sendMail({ to: reg.email, subject, text: body })

    const sent_at = new Date().toISOString()
    await db.from('registrations').update({ sent: true, sent_at }).eq('id', id)
    return json({ ok: true, sent_at })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500)
  }
})
