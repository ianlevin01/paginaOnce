import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const PIXEL_ID_ORIGINAL = '2410721742669918'
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Ajusta el index.html según el sitio (variables de entorno, se resuelven al construir):
//  - VITE_SITE_NAME     → título de la pestaña (por defecto "Oncepuntos")
//  - VITE_META_PIXEL_ID → id del Pixel de Facebook; por defecto el de Oncepuntos; "none" lo quita
function htmlPorSitio(env) {
  return {
    name: 'html-por-sitio',
    transformIndexHtml(html) {
      const nombre = env.VITE_SITE_NAME || 'Oncepuntos'
      const pixel = env.VITE_META_PIXEL_ID ?? PIXEL_ID_ORIGINAL
      let out = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(nombre)}</title>`)
      if (pixel === '' || pixel.toLowerCase() === 'none') {
        out = out.replace(/<!-- Meta Pixel Code -->[\s\S]*?<!-- End Meta Pixel Code -->/, '')
      } else if (pixel !== PIXEL_ID_ORIGINAL && /^\d+$/.test(pixel)) {
        out = out.split(PIXEL_ID_ORIGINAL).join(pixel)
      }
      return out
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  return {
    plugins: [react(), htmlPorSitio(env)],
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'assets/[name].[hash].js',
          chunkFileNames: 'assets/[name].[hash].js',
          assetFileNames: 'assets/[name].[hash].[ext]',
        },
      },
    },
  }
})
