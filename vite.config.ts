import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({mode})=>({
  base: './',
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {output:{manualChunks:{math:['katex'],storage:['dexie','papaparse','zod']}}}
  },
  plugins: [{
    name: 'allow-vite-refresh-in-development',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '')
    }
  }, react(), VitePWA({
    disable: mode==='android',
    registerType: 'autoUpdate',
    injectRegister: 'script',
    manifest: {
      name: 'Nhớ', short_name: 'Nhớ', lang: 'vi', start_url: './', scope: './',
      display: 'standalone', theme_color: '#804325', background_color: '#fffaf3',
      icons: [192, 512].map(size => ({
        src: size + '.png', sizes: size + 'x' + size, type: 'image/png'
      }))
    },
    workbox: { maximumFileSizeToCacheInBytes: 5000000, globPatterns: ['course/*.{json,jpg,mp3}','study/*.{json,md}','**/*.{html,js,css,svg,png,wav,woff2,webmanifest}'] }
  })]
}))
