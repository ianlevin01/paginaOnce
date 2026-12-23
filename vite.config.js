import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const PIXEL_ID_ORIGINAL = '2410721742669918'
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Ajusta el index.html según el sitio (variables de entorno, se resuelven al construir):
//  - VITE_SITE_NAME     → título de la pestaña (por defecto "Oncepuntos")
//  - VITE_META_PIXEL_ID → id del Pixel de Facebook; por defecto el de Oncepuntos; "none" lo quita
// Si el proyecto es el de las tiendas de la plataforma (VITE_TENANT_DOMAIN), el título inicial es neutro
// (cada tienda se pone el suyo al cargar) y por defecto no lleva Pixel: el de Oncepuntos no debe medir otras tiendas.
function htmlPorSitio(env) {
  const esPlataforma = !!(env.VITE_TENANT_DOMAIN || '').trim()
  return {
    name: 'html-por-sitio',
    transformIndexHtml(html) {
      const nombre = env.VITE_SITE_NAME || (esPlataforma ? 'Tienda online' : 'Oncepuntos')
      const pixel = env.VITE_META_PIXEL_ID ?? (esPlataforma ? 'none' : PIXEL_ID_ORIGINAL)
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

// VITE_NEGOCIO_ID tiene que ser un id de negocio (uuid). Si está mal escrito se corta el build: es preferible que el despliegue falle a que
// la web se publique con otro catálogo (el de Oncepuntos) o con pedidos yendo a un negocio que no es.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
function validarNegocio(env) {
  const v = (env.VITE_NEGOCIO_ID || '').trim()
  if (v && !UUID.test(v)) {
    throw new Error(`VITE_NEGOCIO_ID no es un id de negocio válido: "${v}". Tiene que verse así: 00000000-0000-0000-0000-000000000001 (o dejarse vacía para usar Oncepuntos).`)
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  validarNegocio(env)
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
