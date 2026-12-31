import { createRoot } from 'react-dom/client'
import '@fontsource-variable/gabarito'
import '@fontsource-variable/nunito-sans'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import { App } from './App.tsx'

createRoot(document.getElementById('app')!).render(<App />)
