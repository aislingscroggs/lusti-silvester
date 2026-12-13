import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header.jsx'
import Login from '../components/Login.jsx'
import Registrations from '../components/Registrations.jsx'
import GuestList from '../components/GuestList.jsx'
import Templates from '../components/Templates.jsx'
import Settings from '../components/Settings.jsx'
import CheckIn from '../components/CheckIn.jsx'
import { useToast } from '../components/Toast.jsx'
import * as api from '../lib/api.js'
import { DEFAULT_TEMPLATES } from '../lib/mail.js'
import { supabase } from '../lib/supabase.js'

const TABS = [
  ['list', 'Anmeldungen'],
  ['checkin', 'Einlass'],
  ['guests', 'Gästeliste (Security)'],
  ['tpl', 'Mailvorlagen'],
  ['settings', 'Einstellungen'],
]

export default function AdminPage() {
  const [session, setSession] = useState(undefined) // undefined = lädt
  const [admin, setAdmin] = useState(null)
  const [adminError, setAdminError] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setAdmin(null)
    setAdminError('')
    if (session)
      api.isAdmin().then(setAdmin, (e) => {
        setAdminError(e.message || String(e))
        setAdmin(false)
      })
  }, [session])

  if (session === undefined || (session && admin === null)) return <p className="wrap note pad">Lade…</p>
  if (!session || !admin)
    return <Login notAdmin={session && admin === false} email={session?.user.email} error={adminError} />
  return <Dashboard email={session.user.email} />
}

function Dashboard({ email }) {
  const [list, setList] = useState(null)
  const [settings, setSettings] = useState({ signup_open: true, templates: DEFAULT_TEMPLATES, drinks_url: null })
  const [tab, setTab] = useState('list')
  const [loadError, setLoadError] = useState('')
  const [toast, showToast] = useToast()

  const reload = useCallback(async () => {
    try {
      const [rows, s] = await Promise.all([api.listRegistrations(), api.getSettings()])
      setList(rows)
      setSettings({ signup_open: s.signup_open, templates: { ...DEFAULT_TEMPLATES, ...s.templates }, drinks_url: s.drinks_url || null })
      setLoadError('')
    } catch (e) {
      setLoadError(`Laden fehlgeschlagen: ${e.message}`)
    }
  }, [])

  useEffect(() => {
    reload()
    // Live: neue Anmeldungen und Änderungen von anderen Geräten
    return api.subscribe(({ type, item, id }) =>
      setList((l) => {
        if (!l) return l
        if (type === 'DELETE') return l.filter((x) => x.id !== id)
        if (type === 'INSERT' && !l.some((x) => x.id === item.id)) return [...l, item]
        return l.map((x) => (x.id === item.id ? item : x))
      }),
    )
  }, [reload])

  // Optimistisch ändern, bei Fehler neu laden
  const update = async (id, patch) => {
    setList((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
    try {
      await api.updateRegistration(id, patch)
    } catch (e) {
      showToast('Speichern fehlgeschlagen')
      reload()
    }
  }

  // Nach erfolgreichem Versand (die Edge Function hat schon gespeichert)
  const markSent = (id, iso) =>
    setList((l) =>
      l.map((x) => (x.id === id ? { ...x, sent: true, sentAt: new Date(iso || Date.now()).toLocaleDateString('de-AT') } : x)),
    )

  const remove = async (id) => {
    setList((l) => l.filter((x) => x.id !== id))
    try {
      await api.deleteRegistration(id)
      showToast('Anmeldung gelöscht')
    } catch {
      showToast('Löschen fehlgeschlagen')
      reload()
    }
  }

  // Vorlagen: verzögert speichern, während getippt wird
  const tplTimer = useRef()
  const changeTemplates = (templates) => {
    setSettings((s) => ({ ...s, templates }))
    clearTimeout(tplTimer.current)
    tplTimer.current = setTimeout(
      () => api.updateSettings({ templates }).catch(() => showToast('Vorlagen nicht gespeichert')),
      600,
    )
  }

  const setSignupOpen = async (open) => {
    setSettings((s) => ({ ...s, signup_open: open }))
    try {
      await api.updateSettings({ signup_open: open })
      showToast(open ? 'Anmeldung geöffnet' : 'Anmeldung geschlossen')
    } catch {
      showToast('Speichern fehlgeschlagen')
      reload()
    }
  }

  if (!list) return <p className="wrap note pad">{loadError || 'Lade Anmeldungen…'}</p>

  return (
    <>
      <Header list={list} signupOpen={settings.signup_open} />
      <main className="wrap">
        <nav className="tabs">
          {TABS.map(([k, label]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </nav>
        {loadError && <p className="err">{loadError}</p>}

        {tab === 'list' && (
          <Registrations
            list={list}
            tpl={settings.templates}
            onUpdate={update}
            onSent={markSent}
            onDelete={remove}
            toast={showToast}
          />
        )}
        {tab === 'checkin' && <CheckIn list={list} onUpdate={update} />}
        {tab === 'guests' && <GuestList list={list} toast={showToast} />}
        {tab === 'tpl' && <Templates tpl={settings.templates} onChange={changeTemplates} toast={showToast} />}
        {tab === 'settings' && (
          <Settings
            list={list}
            email={email}
            signupOpen={settings.signup_open}
            onSignupOpen={setSignupOpen}
            drinksUrl={settings.drinks_url}
            onDrinksUrl={(drinks_url) => setSettings((s) => ({ ...s, drinks_url }))}
            toast={showToast}
          />
        )}
      </main>
      {toast}
    </>
  )
}
