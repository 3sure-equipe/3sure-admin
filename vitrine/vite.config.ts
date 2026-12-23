import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// A prévia do link (WhatsApp, Instagram) exige endereço completo; a Vercel informa o domínio no build
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
export default defineConfig({
  plugins: [react(), { name: 'og', transformIndexHtml: (h) => h.replaceAll('%SITE%', host ? `https://${host}` : '') }],
})
