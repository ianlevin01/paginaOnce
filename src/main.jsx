import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { applyTheme, TENANT_BUILD } from './config/site.js'

if (TENANT_BUILD) {
  // Web de las tiendas de la plataforma (subdominios): primero se carga la marca de la tienda, ver tenant/boot.jsx
  import('./tenant/boot.jsx').then((m) => m.bootTenant(document.getElementById('root'), <App />))
} else {
  applyTheme()

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
