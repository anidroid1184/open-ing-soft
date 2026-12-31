import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative paths: the same build works on GitHub Pages and in any subfolder.
export default defineConfig({ base: './', plugins: [react()] })
