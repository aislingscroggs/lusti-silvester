# Silvester Lusti – Anmeldungen

Admin-Tool für die Silvesterparty: Anmeldungen aus dem Google Formular (CSV) importieren,
pro Anmeldung die Person und ihre Mitbringsel einzeln zu- oder absagen und den passenden
Mailtext (Zusage / Teilweise / Absage) kopieren. Dazu eine alphabetische Gästeliste für die Security.

Alle Daten bleiben im Browser (localStorage). Es gibt keinen Server. Über „Import & Backup“
lässt sich ein Backup als JSON herunterladen und auf einem anderen Gerät wieder laden.

## Lokal starten

```sh
npm install
npm run dev
```

## Aufbau

```
src/
  App.jsx                    Tabs, State, Speichern
  components/
    Header.jsx               Titel und Zahlen
    Registrations.jsx        Liste, Suche, Filter
    RegistrationPanel.jsx    Häkchen pro Person, Mailtext
    GuestList.jsx            Gästeliste für die Security
    Templates.jsx            Mailvorlagen bearbeiten
    ImportView.jsx           CSV-Import, Backup, Löschen
    Toast.jsx                Hinweis-Einblendung, Kopieren
  lib/
    csv.js                   CSV lesen, Spalten erkennen
    registrations.js         IDs, Zusammenführen, Status, Dubletten
    mail.js                  Standard-Vorlagen, Mail bauen
    storage.js               localStorage, Backup
    sample.js                Beispieldaten
  styles.css
```

## Veröffentlichen auf GitHub Pages

1. Auf GitHub ein neues Repository anlegen. Der Name bestimmt die URL:
   `https://<benutzername>.github.io/<repo-name>/`
2. Den Code pushen (Branch `main`).
3. Im Repo unter **Settings → Pages → Build and deployment → Source** „GitHub Actions“ wählen.
4. Bei jedem Push auf `main` baut und veröffentlicht `.github/workflows/deploy.yml` die Seite.

**URL ändern:** Repo umbenennen (Settings → General), oder unter Settings → Pages eine eigene
Domain eintragen. Weil `vite.config.js` relative Pfade nutzt (`base: './'`), muss im Code nichts
angepasst werden.

Hinweis: Lokal gespeicherte Daten hängen an der genauen Adresse. Vor einem URL-Wechsel ein Backup
herunterladen und danach unter der neuen URL wieder laden.
