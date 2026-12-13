# Silvester Lusti – Anmeldungen

- **Öffentliche Seite** (`/`): Einladung mit Programm und Regeln, Anmeldeformular
  (vollständiger Name, E-Mail, bis zu 5 Mitbringsel).
- **Admin-Bereich** (`/#admin`, mit Login): Anmeldungen live sehen, die Person und jedes Mitbringsel
  einzeln zu- oder absagen, den passenden Mailtext (Zusage / Teilweise / Absage) kopieren,
  Gästeliste für die Security, Mailvorlagen bearbeiten, Anmeldung öffnen/schließen, CSV-Export,
  Getränkekarte (PDF) hochladen – sie erscheint dann auf der Anmeldeseite.

Frontend: Vite + React auf GitHub Pages. Datenbank und Login: [Supabase](https://supabase.com) (Gratis-Tarif).

## Einrichten

### 1. Supabase

1. Auf supabase.com ein kostenloses Projekt anlegen (Region z.B. Frankfurt).
2. **SQL Editor → New query**: den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) einfügen und ausführen,
   danach genauso [`supabase/02_getraenkekarte.sql`](supabase/02_getraenkekarte.sql).
3. **Authentication → Sign In / Providers**: „Allow new users to sign up“ **ausschalten**
   (nur du sollst ein Konto haben).
4. **Authentication → Users → Add user → Create new user**: deine E-Mail und ein Passwort,
   „Auto Confirm User“ anhaken.
5. Im SQL Editor dich zum Admin machen:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'deine@adresse.at';
   ```
6. **Project Settings → API Keys**: die Project URL und den **Publishable key** (bzw. „anon public“)
   notieren. Diesen Schlüssel darf jede:r sehen – die Regeln aus `schema.sql` schützen die Daten.
   Den **secret / service_role** Key nie verwenden oder veröffentlichen.

### 2. Lokal starten

```sh
cp .env.example .env.local   # URL und Key eintragen
npm install
npm run dev
```

### 3. GitHub Pages

1. Neues Repository auf GitHub anlegen und den Code pushen (Branch `main`).
   Der Repo-Name bestimmt die URL: `https://<benutzername>.github.io/<repo-name>/`
2. **Settings → Secrets and variables → Actions → Variables**: `VITE_SUPABASE_URL` und
   `VITE_SUPABASE_KEY` anlegen.
3. **Settings → Pages → Source**: „GitHub Actions“ wählen.
4. Jeder Push auf `main` baut und veröffentlicht die Seite (`.github/workflows/deploy.yml`).
   Nach Schritt 2/3 einmal unter **Actions → Deploy to GitHub Pages → Run workflow** starten.

**URL ändern:** Repo umbenennen (Settings → General) oder unter Settings → Pages eine eigene Domain
eintragen. Im Code muss nichts angepasst werden (`base: './'` in `vite.config.js`).

## Wer darf was?

| | Gäste | Admin |
|---|---|---|
| Sich eintragen (solange offen) | ✓ | ✓ |
| Anmeldungen lesen | – | ✓ |
| Häkchen setzen, löschen, Vorlagen ändern | – | ✓ |

Die Datenbank prüft außerdem: Vor- und Nachname, gültige E-Mail, jede E-Mail nur einmal,
höchstens 5 Mitbringsel. Gäste können nur Name, E-Mail und Mitbringsel setzen.

## Mailversand (Ein-Klick-Bestätigung + Benachrichtigung)

Zwei Supabase Edge Functions verschicken Mails per SMTP:

- `send-decision`: Im Admin-Bereich schickt „Zusage senden“ / „✓ Zusagen“ die Mail direkt an die
  Anmeldung (5 Sekunden lang abbrechbar) und markiert sie als gesendet.
- `notify-admins`: Bei jeder neuen Anmeldung bekommen alle Admins eine Mail mit Link zum Admin-Bereich.

Einrichten:

1. **SMTP-Zugang besorgen.** Mit Gmail: Google-Konto → Sicherheit → 2-Faktor-Authentifizierung an →
   „App-Passwörter“ → neues App-Passwort erzeugen. Andere Anbieter gehen auch (SMTP mit Port 465).
2. `cp supabase/.env.example supabase/.env` und ausfüllen. `WEBHOOK_SECRET` z.B. mit
   `openssl rand -hex 24` erzeugen.
3. Functions und Secrets hochladen (einmalig `npx supabase login`, Projekt-ID aus der Supabase-URL):
   ```sh
   npx supabase functions deploy send-decision notify-admins --project-ref DEIN-PROJEKT
   npx supabase secrets set --env-file supabase/.env --project-ref DEIN-PROJEKT
   ```
4. [`supabase/03_mails.sql`](supabase/03_mails.sql) und [`supabase/04_einlass.sql`](supabase/04_einlass.sql) im SQL Editor ausführen – vorher `DEIN-PROJEKT` und
   `DEIN-GEHEIMNIS` (= `WEBHOOK_SECRET`) ersetzen. Die Datei mit Geheimnis nicht committen.

Wichtig gegen Spam: `MAIL_FROM` muss dieselbe Adresse wie `SMTP_USER` sein.

Zusagen enthalten einen **QR-Code für den Einlass**. Im Admin-Bereich unter „Einlass“ scannt man ihn mit
der Handykamera und hakt die Personen der Anmeldung einzeln oder alle auf einmal ab. Ohne QR-Code geht
es über die Namenssuche.

Gmail erlaubt etwa 500 Mails pro Tag – für die Party reicht das locker.

## Schriften

Das Design nutzt **Termina** (Überschriften) und **Neue Helvetica** (Text). Beide sind Kaufschriften:

- **Termina** über Adobe Fonts: auf fonts.adobe.com Termina zu einem **Web Project** hinzufügen,
  als Domain `aislingscroggs.github.io` (und für lokal `localhost`) eintragen. Die Projekt-ID
  (z.B. `abc1def`) als Repo-Variable `VITE_ADOBE_FONTS_KIT` anlegen (und lokal in `.env.local`).
- **Neue Helvetica** / Helvetica Neue ist auf Apple-Geräten installiert und wird dort genutzt.
  Wer eine Web-Lizenz hat, kann die Schrift über `@font-face` in `src/styles.css` einbinden.

Ohne diese Schriften springen freie Ersatzschriften ein: Archivo extrabreit statt Termina, Inter statt Helvetica.

## Inhalte anpassen

- Einladungstext, Programm, Regeln: [`src/content/invitation.js`](src/content/invitation.js)
- Standard-Mailvorlagen: [`src/lib/mail.js`](src/lib/mail.js). Im Admin-Bereich unter „Mailvorlagen“
  bearbeitete Texte werden in der Datenbank gespeichert und haben Vorrang.

## Aufbau

```
supabase/schema.sql          Tabellen, Zugriffsregeln, Live-Updates
supabase/02_getraenkekarte.sql  Speicher für die Getränkekarte (PDF)
supabase/03_mails.sql        Trigger: Admins bei neuer Anmeldung benachrichtigen
supabase/04_einlass.sql      Spalte für den Einlass (wer ist schon da)
supabase/functions/          Edge Functions: send-decision, notify-admins (SMTP)
src/
  App.jsx                    Weiche: Anmeldeseite oder #admin
  content/invitation.js      Einladungstext
  assets/fisch.jpg           Der Fisch unten auf der Anmeldeseite
  pages/
    SignupPage.jsx           Öffentliche Seite mit Formular
    AdminPage.jsx            Login-Prüfung, Daten laden, live aktualisieren
  components/
    Login.jsx                Admin-Login
    Header.jsx               Titel und Zahlen
    Registrations.jsx        Liste, Suche, Filter
    RegistrationPanel.jsx    Häkchen pro Person, Mailtext, Löschen
    GuestList.jsx            Gästeliste für die Security
    Templates.jsx            Mailvorlagen bearbeiten
    Settings.jsx             Anmeldung öffnen/schließen, Getränkekarte, CSV-Export, Abmelden
    CheckIn.jsx              Einlass: QR scannen, Namen suchen, Personen abhaken
    QrScanner.jsx            Kamera + QR-Erkennung (jsQR)
    Toast.jsx                Hinweis-Einblendung, Kopieren
  lib/
    supabase.js              Verbindung
    api.js                   Alle Datenbank-Zugriffe
    registrations.js         Status, Dubletten, Gästeliste, CSV
    mail.js                  Mailvorlagen, Mail bauen
  styles.css
```

## Nach der Party

Daten löschen (im SQL Editor): `delete from public.registrations;`
