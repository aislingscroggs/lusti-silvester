// Mailversand per SMTP (Port 465 / SSL – Supabase blockiert 25 und 587).
// Secrets: SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM, optional SMTP_PORT (Standard 465)
import nodemailer from 'npm:nodemailer@6.9.16'

const env = (k: string) => {
  const v = Deno.env.get(k)
  if (!v) throw new Error(`Secret ${k} fehlt (siehe README: Mailversand)`)
  return v
}

let transport: ReturnType<typeof nodemailer.createTransport> | null = null

export async function sendMail(opts: { to: string | string[]; subject: string; text: string; replyTo?: string }) {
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
    replyTo: opts.replyTo || Deno.env.get('MAIL_REPLY_TO') || undefined,
  })
}
