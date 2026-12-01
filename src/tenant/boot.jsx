// Arranque de las tiendas de la plataforma (<tienda>.oncepuntosmayorista.com).
// Solo se carga si el proyecto de Vercel define VITE_TENANT_DOMAIN (ver main.jsx): Oncepuntos y masXmenos no pasan por acá.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { aplicarTienda, applyTheme, tenantSlugFromHost, TENANT_DOMAIN_NAME } from "../config/site.js";

const API_URL = import.meta.env.VITE_API_URL ?? "https://gestionmayorista.online";
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// null = la tienda no existe, está en borrador o suspendida
// "no-cache": el servidor deja guardar la respuesta 30 s (incluso un 404), y así una tienda recién publicada o editada
// seguiría viéndose como estaba. Revalida con el ETag, que casi no cuesta.
async function cargarTienda(slug, signal) {
  const res = await fetch(`${API_URL}/api/tiendas/publico/${encodeURIComponent(slug)}`, { signal, cache: "no-cache" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const t = await res.json();
  if (!t || typeof t.slug !== "string" || typeof t.name !== "string") throw new Error("Respuesta inválida");
  return t;
}

// Icono de la pestaña: el logo de la tienda o, si no tiene, su inicial sobre el color principal
function ponerIcono(t) {
  const link = document.querySelector('link[rel="icon"]');
  if (!link) return;
  if (t.logo_url) {
    link.removeAttribute("type");
    link.href = t.logo_url;
    return;
  }
  const color = HEX.test(t.accent || "") ? t.accent : "#2563eb";
  const inicial = (t.name.trim()[0] || "T").toUpperCase().replace(/[<>&"']/g, "T");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="45" font-family="sans-serif" font-size="36" font-weight="700" text-anchor="middle" fill="#fff">${inicial}</text></svg>`;
  link.type = "image/svg+xml";
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const pantalla = {
  minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center",
  background: "#f7f9fc", color: "#0f1923", fontFamily: "var(--sans, system-ui, sans-serif)",
};

function Aviso({ titulo, texto, accion }) {
  return (
    <div style={pantalla}>
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ fontSize: 24, margin: "0 0 10px", lineHeight: 1.2 }}>{titulo}</h1>
        <p style={{ margin: "0 0 22px", color: "#4a5568", lineHeight: 1.55 }}>{texto}</p>
        {accion}
      </div>
    </div>
  );
}

const botonAviso = {
  display: "inline-block", padding: "11px 22px", borderRadius: 10, border: 0, background: "#2563eb",
  color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", textDecoration: "none",
};

function TenantGate({ children }) {
  const slug = tenantSlugFromHost(window.location.hostname);
  const [estado, setEstado] = useState(slug ? "cargando" : "no-existe");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!slug) { document.title = "Tienda no disponible"; return undefined; }
    const ctl = new AbortController();
    cargarTienda(slug, ctl.signal)
      .then((t) => {
        if (!t) { document.title = "Tienda no disponible"; setEstado("no-existe"); return; }
        // Primero se fija la marca y recién después se dibuja la web: nunca se ve la de Oncepuntos
        aplicarTienda(t);
        applyTheme(t.accent, t.accent2);
        document.title = t.name;
        ponerIcono(t);
        setEstado("lista");
      })
      .catch((e) => { if (e.name !== "AbortError") setEstado("error"); });
    return () => ctl.abort();
  }, [slug, intento]);

  if (estado === "lista") return children;

  if (estado === "no-existe") {
    return (
      <Aviso
        titulo="Esta tienda no está disponible"
        texto="La dirección no corresponde a una tienda activa. Si es tuya, revisá que esté publicada."
        accion={<a href={`https://plataforma.${TENANT_DOMAIN_NAME}`} style={botonAviso}>Crear mi tienda</a>}
      />
    );
  }

  if (estado === "error") {
    return (
      <Aviso
        titulo="No pudimos cargar la tienda"
        texto="Revisá tu conexión e intentá de nuevo."
        accion={<button type="button" style={botonAviso} onClick={() => { setEstado("cargando"); setIntento((n) => n + 1); }}>Reintentar</button>}
      />
    );
  }

  // Cargando: pantalla en blanco con un indicador discreto (la API responde en una fracción de segundo)
  return (
    <div style={pantalla} aria-busy="true">
      <style>{"@keyframes tenant-giro{to{transform:rotate(360deg)}}"}</style>
      <span
        role="status"
        aria-label="Cargando tienda"
        style={{ width: 26, height: 26, borderRadius: "50%", border: "3px solid #dbe3ee", borderTopColor: "#2563eb", animation: "tenant-giro .8s linear infinite" }}
      />
    </div>
  );
}

export function bootTenant(rootEl, app) {
  createRoot(rootEl).render(
    <StrictMode>
      <TenantGate>{app}</TenantGate>
    </StrictMode>,
  );
}
