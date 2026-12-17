import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'http://localhost:4321',
  telemetry: false,
  vite: {
    plugins: [tailwindcss()],
  },
})
