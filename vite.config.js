import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' = relative Pfade, damit die Seite unter jedem Repo-Namen
// oder jeder eigenen Domain funktioniert.
export default defineConfig({
  plugins: [react()],
  base: './',
})
