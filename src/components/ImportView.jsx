import { useState } from 'react'
import { parseCSV, toRecords } from '../lib/csv.js'
import { mergeRecords } from '../lib/registrations.js'
import { downloadBackup, parseBackup } from '../lib/storage.js'

export default function ImportView({ state, setState, toast }) {
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState('')
  const [armed, setArmed] = useState(false)

  const importCsv = (text) => {
    try {
      const records = toRecords(parseCSV(text))
      const base = state.demo ? {} : state.items
      const { items, added, changed } = mergeRecords(base, records)
      setState((s) => ({ ...s, items, demo: false }))
      setMsg(`${records.length} Zeilen gelesen: ${added} neue Anmeldungen, ${changed} geändert.`)
      toast(`${added} neue Anmeldungen importiert`)
    } catch (e) {
      setMsg(`Import fehlgeschlagen: ${e.message}`)
    }
  }

  const restore = (text) => {
    try {
      const b = parseBackup(text)
      setState({ ...b, demo: false })
      setMsg(`Backup geladen: ${Object.keys(b.items).length} Anmeldungen.`)
      toast('Backup geladen')
    } catch (e) {
      setMsg(`Backup konnte nicht geladen werden: ${e.message}`)
    }
  }

  const onFile = (handler) => (e) => {
    const f = e.target.files[0]
    if (f) f.text().then(handler)
    e.target.value = ''
  }

  const wipe = () => {
    if (!armed) {
      setArmed(true)
      setTimeout(() => setArmed(false), 4000)
      return
    }
    setArmed(false)
    setState((s) => ({ ...s, items: {}, demo: false }))
    setMsg('Alle Anmeldungen gelöscht.')
  }

  return (
    <section>
      <details open>
        <summary>So richtest du das Google Formular ein</summary>
        <ol>
          <li>Unter forms.google.com ein neues Formular anlegen. Den Einladungstext in die Beschreibung kopieren.</li>
          <li>
            Fragen anlegen: <code>Vollständiger Name</code> (Kurzantwort, Pflicht), <code>E-Mail</code>{' '}
            (Kurzantwort, Pflicht, Validierung auf E-Mail), dann <code>Mitbringsel 1</code> bis{' '}
            <code>Mitbringsel 5</code> (je Kurzantwort, optional).
          </li>
          <li>Unter „Antworten“ auf „In Google Sheets verknüpfen“ klicken. Im Sheet: Datei → Herunterladen → CSV.</li>
          <li>Die CSV hier hochladen. Jederzeit wiederholbar: Neue Anmeldungen kommen dazu, deine Häkchen bleiben.</li>
        </ol>
        <p className="note">
          Andere Formular-Tools gehen auch. Spalten werden an Wörtern wie „Name“, „Mail“, „Mitbringsel“,
          „Begleitung“ oder „Person“ erkannt. Mehrere Namen in einem Feld (pro Zeile oder mit Komma) werden
          aufgeteilt.
        </p>
      </details>

      <h2 className="sub">Anmeldungen importieren</h2>
      <div className="bar">
        <label className="btn pri">
          CSV-Datei wählen
          <input type="file" accept=".csv,text/csv,text/plain" onChange={onFile(importCsv)} />
        </label>
        <span className="note">oder Inhalt unten einfügen:</span>
      </div>
      <textarea
        value={paste}
        onChange={(e) => setPaste(e.target.value)}
        placeholder="Zeitstempel,Vollständiger Name,E-Mail,Mitbringsel 1,…"
      />
      <div className="acts">
        <button className="pri" onClick={() => paste.trim() && importCsv(paste)}>
          Eingefügtes importieren
        </button>
      </div>

      <h2 className="sub">Backup</h2>
      <p className="note">
        Alle Daten (Anmeldungen, Häkchen, Vorlagen) liegen nur in diesem Browser – nichts geht an einen
        Server. Lade ab und zu ein Backup herunter. Damit kannst du auch auf einem anderen Gerät oder
        Browser weitermachen.
      </p>
      <div className="acts">
        <button onClick={() => downloadBackup(state)} disabled={state.demo}>
          Backup herunterladen
        </button>
        <label className="btn">
          Backup laden
          <input type="file" accept=".json,application/json" onChange={onFile(restore)} />
        </label>
        <button onClick={wipe}>{armed ? 'Wirklich alles löschen? Nochmal klicken' : 'Alle Daten löschen'}</button>
      </div>
      <p className="note" role="status">{msg}</p>
    </section>
  )
}
