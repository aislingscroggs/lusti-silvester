// Einladungstext für die öffentliche Anmeldeseite. Hier anpassen, z.B. wenn das DJ-Lineup kommt.

export const invitation = {
  title: 'Silvester in der Lusti',
  heroTop: 'Silvester',
  heroBottom: 'in der Lusti',
  date: '31.12.2026',
  doors: 'Türen ab 21:00',
  presents: 'Lusti presents_ letztes Silvester',
  subline: '3 Wohnungen / 2 Stockwerke / nur mit Anmeldung',
  // Kurzform fürs Lineup im Kopf (hochgestellt = Uhrzeit)
  lineup: [
    { t: '21', l: 'Türen auf' },
    { t: '22–23', l: 'Konzert' },
    { t: '0:30', l: 'Konzert 2' },
    { t: '01–∞', l: 'DJs' },
  ],
  ticker: ['Letztes Silvester in der Lusti', '3 Wohnungen', '2 Stockwerke', 'Dancefloor', 'Technofloor im Bad', 'Beerpong', '2 Konzerte', 'DJs bis spät', 'Nur mit Anmeldung'],
  intro:
    'Wir feiern zum letzten Mal in der Lusti ein Silvester und würden uns über dein Erscheinen sehr freuen! Der Plan: eine Party über 3 Wohnungen auf 2 Stockwerken.',

  floors: [
    {
      name: 'Tür 6',
      text: 'Dancefloor (klein) mit großem Wohnzimmer und Bar in der Küche. Rauchen im ausgewählten Zimmer erlaubt.',
    },
    {
      name: 'Tür 12–13',
      text: 'Sitzgelegenheiten am Gang, großes Badezimmer als Technofloor für die späten Stunden, dazu Beerpong.',
    },
    {
      name: 'Tür 14',
      text: 'Wohnzimmer mit XXL-Sitzlandschaft und zweiter Bar in der Küche.',
    },
  ],

  barNote: 'An beiden Bars nur Kartenzahlung.',

  program: [
    { time: '21:00', text: 'Offene Türen' },
    { time: '22:00', text: 'Kleines Konzert in Tür 6 (bis ca. 23 Uhr)' },
    { time: '23:30', text: 'Pause bis 0:30' },
    { time: '0:30', text: 'Konzert Nummer 2 (bis 1 Uhr)' },
    { time: 'danach', text: 'DJs auf dem kleinen Floor und im Badezimmer – Lineup kommt kurz vorher' },
  ],

  rules: [
    {
      title: 'Nur mit Anmeldung',
      text: 'Damit es nicht wieder eskaliert, kommt man ausschließlich mit Anmeldung rein – auch Mitbringsel. Trag unter deinem Namen nur Leute ein, die du ziemlich sicher mitbringst. Bitte nicht etliche Namen eintragen, sondern lieber kurz warten und z.B. vor Weihnachten eintragen, damit alle eine Chance haben.',
    },
    {
      title: 'Security unten',
      text: 'Reingelassen wird nur mit gültiger Anmeldung. Wir schmuggeln niemanden rein, und die Security kann niemanden nachtragen.',
    },
    { title: 'Respekt', text: 'Respektvoller Umgang im Stiegenhaus und mit uns. Unsere Ansagen bitte respektieren – im Haus haben wir eine tolle Gemeinschaft, und das soll trotz der „erhöhten“ Lautstärke so bleiben.' },
    { title: 'Müll', text: 'Überall stehen Müll- und Pfandsackerl. Bitte richtig entsorgen.' },
    { title: 'Keine Schuhe', text: 'Schuhe vor der Wohnung ausziehen!' },
    {
      title: 'Was mit den Bareinnahmen passiert',
      text: 'Sie decken unsere Kosten (Soundsetup, DIY-Deko, Beschaffung), eine kleine Spende für Künstler:innen und DJs, eine Essensbestellung für den Tag danach und der Rest geht als Kollektivspende ins nächste Jahr. Motto: Hauptsache kein Null-Geschäft. Die Preise waren bisher mehr als fair (ca. 1,50 für ein Bier).',
    },
    {
      title: 'Safespace',
      text: 'Wir sind alle AWA-geschult. Wenn du Hilfe brauchst, findest du sie bei uns.',
    },
  ],

  formNote:
    'Du bekommst eine Bestätigung oder eine Absage per Mail. Deine Mitbringsel werden in der Bestätigung erwähnt – es kann also sein, dass nur du oder ein Teil deiner Mitbringsel kommen kann. In der Bestätigung ist dein QR-Code für den Einlass. Schau sicherheitshalber auch im Spam-Ordner nach.',

  privacy:
    'Wir speichern deine Angaben nur, um die Party zu organisieren, und löschen sie danach.',
}
