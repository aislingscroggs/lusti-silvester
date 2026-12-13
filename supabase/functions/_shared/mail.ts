// Mailversand per SMTP (Port 465 / SSL – Supabase blockiert 25 und 587).
// Secrets: SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM, optional SMTP_PORT (Standard 465), MAIL_REPLY_TO
import nodemailer from 'npm:nodemailer@6.9.16'

const env = (k: string) => {
  const v = Deno.env.get(k)
  if (!v) throw new Error(`Secret ${k} fehlt (siehe README: Mailversand)`)
  return v
}

let transport: ReturnType<typeof nodemailer.createTransport> | null = null

type Attachment = { filename: string; content: Uint8Array; cid?: string; contentType?: string }

export async function sendMail(opts: {
  to: string | string[]
  subject: string
  text: string
  html?: string
  attachments?: Attachment[]
}) {
  transport ||= nodemailer.createTransport({
    host: env('SMTP_HOST'),
    port: Number(Deno.env.get('SMTP_PORT') || 465),
    secure: true,
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
  })
  await transport.sendMail({
    from: env('MAIL_FROM'),
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    attachments: opts.attachments,
    replyTo: Deno.env.get('MAIL_REPLY_TO') || undefined,
  })
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// Schlichte HTML-Version: Text in Absätzen, optional ein Block mit Bild.
export function textToHtml(text: string, extra = '') {
  const paras = text
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#ffffff;color:#111111;font:15px/1.55 Helvetica,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto">${paras}${extra}</div></body></html>`
}

export { esc }
