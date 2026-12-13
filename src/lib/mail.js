import { status } from './registrations.js'

export const DEFAULT_TEMPLATES = {
  subjYes: 'Silvester in der Lusti – du bist dabei!',
  yes: `Hallo {vorname}!

Schön, dass du kommst: Deine Anmeldung für Silvester in der Lusti ist bestätigt.
{zugesagt}
Bitte denkt daran: Die Security unten lässt nur Leute mit gültiger Anmeldung rein, und Schuhe bleiben vor der Wohnung. An den Bars geht nur Kartenzahlung.

Offene Türen ab 21 Uhr. Wir freuen uns auf euch!

Liebe Grüße`,
  subjPart: 'Silvester in der Lusti – deine Anmeldung',
  part: `Hallo {vorname}!

Schön, dass du kommst: Du bist für Silvester in der Lusti angemeldet.
{zugesagt}
Leider haben wir nicht für alle Platz. Folgende Mitbringsel können diesmal nicht dabei sein: {abgesagt}. Bitte gib ihnen Bescheid – die Security kann niemanden nachtragen.

Offene Türen ab 21 Uhr, Schuhe bleiben vor der Wohnung, an den Bars nur Kartenzahlung.

Liebe Grüße`,
  subjNo: 'Silvester in der Lusti – leider ausgebucht',
  no: `Hallo {vorname}!

Danke für deine Anmeldung! Leider sind wir diesmal voll und können dir keinen Platz mehr geben. Das tut uns echt leid.

Wir hoffen, du hast trotzdem einen schönen Jahreswechsel!

Liebe Grüße`,
  withLine: 'Mit dabei sind außerdem: {liste}.',
}

export const TEMPLATE_FIELDS = [
  ['subjYes', 'Betreff: Zusage', false],
  ['yes', 'Text: Zusage (alle dürfen kommen)', true],
  ['subjPart', 'Betreff: Teilweise', false],
  ['part', 'Text: Teilweise (nicht alle Mitbringsel)', true],
  ['subjNo', 'Betreff: Absage', false],
  ['no', 'Text: Absage', true],
  ['withLine', 'Zeile für die Mitbringsel ({liste} = Namen)', false],
]

const joinDe = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} und ${a.at(-1)}`)
const firstName = (n) => String(n).trim().split(/\s+/)[0] || n

export function buildMail(it, T) {
  const st = status(it)
  const yes = it.guests.filter((_, k) => it.sel[0] && it.sel[k + 1])
  const no = it.guests.filter((_, k) => !(it.sel[0] && it.sel[k + 1]))
  const zug = yes.length ? `\n${T.withLine.replace('{liste}', joinDe(yes))}\n` : ''
  const fill = (s) =>
    s
      .replaceAll('{vorname}', firstName(it.name))
      .replaceAll('{name}', it.name)
      .replaceAll('{zugesagt}', zug)
      .replaceAll('{abgesagt}', joinDe(no))
  const subj = { yes: T.subjYes, part: T.subjPart, no: T.subjNo }[st]
  const body = { yes: T.yes, part: T.part, no: T.no }[st]
  return { subject: fill(subj), body: fill(body).replace(/\n{3,}/g, '\n\n') }
}
