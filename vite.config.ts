import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

// base './' so it works on GitHub Pages under /<repo>/ without configuration
export default defineConfig({ base: './', plugins: [preact()] })
