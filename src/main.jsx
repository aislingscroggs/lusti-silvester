import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// Termina über Adobe Fonts: Kit-ID in VITE_ADOBE_FONTS_KIT eintragen (siehe README).
const kit = import.meta.env.VITE_ADOBE_FONTS_KIT
if (kit && /^[a-z0-9]+$/i.test(kit)) {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://use.typekit.net/${kit}.css`
  document.head.appendChild(link)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
