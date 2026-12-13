// Wird von der Datenbank bei jeder neuen Anmeldung aufgerufen (Trigger in 03_mails.sql)
// und schickt allen Admins eine kurze Mail mit Link zum Admin-Bereich.
import { json, serviceClient } from '../_shared/http.ts'
import { sendMail } from '../_shared/mail.ts'

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) return json({ error: 'Nein' }, 401)
  try {
    const { record } = await req.json()
    const db = serviceClient()

    const { data: admins, error: aErr } = await db.from('admins').select('user_id')
    if (aErr) throw new Error(`Admins lesen: ${aErr.message}`)
    const emails: string[] = []
    for (const a of admins || []) {
      const { data, error } = await db.auth.admin.getUserById(a.user_id)
      if (error) throw new Error(`Admin-Konto lesen: ${error.message}`)
      if (data?.user?.email) emails.push(data.user.email)
    }
    if (!emails.length) return json({ ok: true, sent: 0 })

    const { count } = await db.from('registrations').select('id', { count: 'exact', head: true }).eq('sent', false)
    const guests: string[] = record.guests || []
    // Link zum Admin-Bereich; "#admin" ergänzen, falls es beim Speichern verloren ging
    let adminUrl = (Deno.env.get('ADMIN_URL') || '').trim()
    if (adminUrl && !adminUrl.endsWith('#admin')) adminUrl = adminUrl.replace(/#.*$/, '').replace(/\/?$/, '/') + '#admin'

    await sendMail({
      to: emails,
      subject: `Neue Anmeldung: ${record.name}${guests.length ? ` +${guests.length}` : ''}`,
      text: [
        `${record.name} hat sich für Silvester angemeldet.`,
        guests.length ? `Mitbringsel: ${guests.join(', ')}` : 'Kommt allein.',
        `Offene Anmeldungen: ${count ?? '?'}`,
        ...(adminUrl ? ['', 'Zum Bestätigen im Admin-Bereich einloggen:', adminUrl] : []),
      ].join('\n'),
    })
    return json({ ok: true, sent: emails.length })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500)
  }
})
