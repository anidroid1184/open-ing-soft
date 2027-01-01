import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import { App } from './App.tsx'

createRoot(document.getElementById('app')!).render(<App />)
