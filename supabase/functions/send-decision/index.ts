// Admin klickt "Zusage senden": prüft Admin-Rechte, schickt die Mail an die
// E-Mail-Adresse der Anmeldung (nie an eine frei gewählte Adresse) und markiert sie als gesendet.
// Bei Zu- und Teilzusagen kommt ein QR-Code für den Einlass mit.
import QRCode from 'npm:qrcode@1.5.4'
import { cors, json, serviceClient } from '../_shared/http.ts'
import { esc, sendMail, textToHtml } from '../_shared/mail.ts'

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

    const { data: reg, error } = await db
      .from('registrations')
      .select('id, email, name, guests, sel')
      .eq('id', id)
      .single()
    if (error || !reg) return json({ error: 'Anmeldung nicht gefunden' }, 404)

    // Wer darf rein? (sel = null heißt: alle)
    const people: string[] = [reg.name, ...(reg.guests || [])]
    const sel: boolean[] = Array.isArray(reg.sel) && reg.sel.length === people.length ? reg.sel : people.map(() => true)
    const admitted = sel[0] ? people.filter((_, k) => sel[k]) : []

    let text = body
    let html = textToHtml(body)
    const attachments = []

    if (admitted.length) {
      const png = await QRCode.toBuffer(`LUSTI:${reg.id}`, { width: 420, margin: 2, errorCorrectionLevel: 'M' })
      attachments.push({ filename: 'einlass-qr.png', content: new Uint8Array(png), cid: 'einlass-qr', contentType: 'image/png' })
      const names = admitted.join(', ')
      text += `\n\nDein Einlass-QR-Code ist als Bild in dieser Mail. Zeig ihn beim Einlass am Handy her.\nGilt für: ${names}`
      html = textToHtml(
        body,
        `<div style="margin:24px 0 0;padding:20px;border:2px solid #111;text-align:center">
  <p style="margin:0 0 10px;font-weight:bold;text-transform:uppercase;letter-spacing:.05em">Dein Einlass-Code</p>
  <img src="cid:einlass-qr" width="240" height="240" alt="QR-Code für den Einlass" style="display:block;margin:0 auto">
  <p style="margin:12px 0 0">Zeig ihn beim Einlass am Handy her.<br>Gilt für: <b>${esc(names)}</b></p>
</div>`,
      )
    }

    await sendMail({ to: reg.email, subject, text, html, attachments })

    const sent_at = new Date().toISOString()
    await db.from('registrations').update({ sent: true, sent_at }).eq('id', id)
    return json({ ok: true, sent_at })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500)
  }
})
