import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:artifact` produit un seul fichier HTML pour Claude (sans service worker)
const artifact = !!process.env.VITE_ARTIFACT

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: artifact,
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Suivi bébé',
        short_name: 'Bébé',
        description: 'Suivi des biberons, couches, sommeil et croissance',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        background_color: '#0b0d17',
        theme_color: '#0b0d17',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
    ...(artifact ? [viteSingleFile()] : []),
  ],
  build: artifact ? { outDir: 'dist-artifact', copyPublicDir: false } : {},
})
