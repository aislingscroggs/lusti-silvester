import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import Registrations from './components/Registrations.jsx'
import GuestList from './components/GuestList.jsx'
import Templates from './components/Templates.jsx'
import ImportView from './components/ImportView.jsx'
import { useToast } from './components/Toast.jsx'
import { DEFAULT_TEMPLATES } from './lib/mail.js'
import { sampleItems } from './lib/sample.js'
import * as storage from './lib/storage.js'

const TABS = [
  ['list', 'Anmeldungen'],
  ['guests', 'Gästeliste (Security)'],
  ['tpl', 'Mailvorlagen'],
  ['import', 'Import & Backup'],
]

function initialState() {
  const stored = storage.load()
  if (stored && Object.keys(stored.items).length) return { ...stored, demo: false }
  return { items: sampleItems(), tpl: stored?.tpl || { ...DEFAULT_TEMPLATES }, demo: true }
}

export default function App() {
  const [state, setState] = useState(initialState)
  const [tab, setTab] = useState('list')
  const [toast, showToast] = useToast()

  // Speichern bei jeder Änderung (Beispieldaten werden nie gespeichert)
  useEffect(() => {
    if (!state.demo && !storage.save(state)) showToast('Speichern im Browser fehlgeschlagen')
  }, [state, showToast])

  const list = useMemo(
    () => Object.values(state.items).sort((a, b) => a.order - b.order),
    [state.items],
  )

  const updateItem = (id, patch) =>
    setState((s) => ({ ...s, items: { ...s.items, [id]: { ...s.items[id], ...patch } } }))

  return (
    <>
      <Header list={list} />
      <main className="wrap">
        <nav className="tabs">
          {TABS.map(([k, label]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </nav>
        {state.demo && (
          <div className="demo">
            Das hier sind Beispieldaten. Unter „Import & Backup“ lädst du eure echten Anmeldungen hoch.
          </div>
        )}

        {tab === 'list' && (
          <Registrations
            items={state.items}
            list={list}
            tpl={state.tpl}
            onUpdate={updateItem}
            toast={showToast}
          />
        )}
        {tab === 'guests' && <GuestList list={list} toast={showToast} />}
        {tab === 'tpl' && (
          <Templates
            tpl={state.tpl}
            onChange={(tpl) => setState((s) => ({ ...s, tpl }))}
            toast={showToast}
          />
        )}
        {tab === 'import' && (
          <ImportView state={state} setState={setState} toast={showToast} />
        )}
      </main>
      {toast}
    </>
  )
}
