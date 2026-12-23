// Configuración de la web que cambia según el sitio (variables de entorno de Vite, se fijan al construir).
// Si una variable no está cargada se usa el valor de la tienda principal (Oncepuntos), así que
// sin configurar nada la web se ve y funciona igual que siempre. Ver .env.example.
const env = import.meta.env;

// Negocio dueño de esta web: de él salen los productos, las categorías y la lista de precios que se muestran, y a su panel llegan
// los pedidos. Se configura con VITE_NEGOCIO_ID (el id del negocio en el sistema); sin configurar es el de Oncepuntos.
// vite.config.js corta el build si la variable está cargada pero no es un id válido (así una web mal configurada no se publica
// mostrando, por error, el catálogo de Oncepuntos).
export const NEGOCIO_ID_ONCEPUNTOS = "00000000-0000-0000-0000-000000000001";
export const NEGOCIO_ID = (env.VITE_NEGOCIO_ID || "").trim().toLowerCase() || NEGOCIO_ID_ONCEPUNTOS;

// Son `let` solo porque una tienda de la plataforma (ver más abajo) los reemplaza una vez, antes de dibujar la web.
// En Oncepuntos y masXmenos nunca se reasignan.
// Identificador del sitio que viaja en cada pedido. Vacío = tienda principal (Oncepuntos).
export let SITE_ID    = (env.VITE_SITE_ID || "").trim().toLowerCase();
export let SITE_NAME  = env.VITE_SITE_NAME || "Oncepuntos";
export let LOGO_URL   = env.VITE_LOGO_URL || "";
export let HERO_IMAGE = env.VITE_HERO_IMAGE || "/banner.png";
// Nivel de precio (1 a 5) que muestra la tienda
export let PRICE_TIER = env.VITE_PRICE_TIER || "1";
// ¿El sitio tiene nombre propio? Si no, el encabezado muestra el logo de texto "ONCEPUNTOS"
export let HAS_OWN_NAME = !!env.VITE_SITE_NAME;

// ── Tiendas de la plataforma (una por subdominio) ──────────────────────────
// Solo se activa en el proyecto de Vercel que define VITE_TENANT_DOMAIN (p. ej. oncepuntosmayorista.com).
// Sin esa variable nada de esto corre y la web queda exactamente como estaba.
const TENANT_DOMAIN = (env.VITE_TENANT_DOMAIN || "").trim().toLowerCase().replace(/^\.+|\.+$/g, "");
export const TENANT_BUILD = TENANT_DOMAIN !== "";
export const TENANT_DOMAIN_NAME = TENANT_DOMAIN;
// Se completan al cargar la tienda
export let IS_TENANT   = false;
export let TENANT_SLUG = "";

// "luna.oncepuntosmayorista.com" → "luna". Si la dirección no es <algo>.<dominio>, devuelve "".
export function tenantSlugFromHost(host) {
  if (!TENANT_BUILD) return "";
  const h = String(host || "").toLowerCase();
  const suffix = "." + TENANT_DOMAIN;
  if (!h.endsWith(suffix)) return "";
  const label = h.slice(0, -suffix.length);
  return /^[a-z0-9-]+$/.test(label) ? label : "";
}

// Ajusta la web a la tienda que llegó de la API: nombre, logo, banner, nivel de precio y sitio_origen del pedido
export function aplicarTienda(t) {
  IS_TENANT = true;
  TENANT_SLUG = t.slug;
  SITE_ID = t.slug;
  SITE_NAME = t.name;
  LOGO_URL = t.logo_url || "";
  HERO_IMAGE = t.banner_url || "";
  PRICE_TIER = "tienda";
  HAS_OWN_NAME = true;
}

// Parámetro extra de las consultas de productos: solo las tiendas lo llevan (el servidor responde con su precio de venta)
export const tiendaQS = () => (TENANT_SLUG ? `&tienda=${encodeURIComponent(TENANT_SLUG)}` : "");

// ── Colores ────────────────────────────────────────────────────────────────
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function parseHex(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
const toHex = (rgb) => "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const darken = (hex, f) => toHex(parseHex(hex).map((v) => v * (1 - f)));
const rgba = (hex, a) => { const [r, g, b] = parseHex(hex); return `rgba(${r},${g},${b},${a})`; };

// Pisa las variables CSS de color de acento. Sin VITE_COLOR_ACCENT no toca nada.
// Sin argumentos usa las variables de entorno; una tienda de la plataforma pasa sus propios colores.
export function applyTheme(accentColor = env.VITE_COLOR_ACCENT, accentColor2 = env.VITE_COLOR_ACCENT_2) {
  const accent = (accentColor || "").trim();
  if (!HEX.test(accent)) return;
  const accent2 = HEX.test((accentColor2 || "").trim()) ? accentColor2.trim() : accent;
  const dark = darken(accent, 0.2);

  const vars = {
    "--accent":        accent,
    "--accent-dark":   dark,
    "--accent-2":      accent2,
    "--accent-light":  rgba(accent, 0.08),
    "--accent-border": rgba(accent, 0.25),
    "--gradient":      `linear-gradient(135deg, ${dark} 0%, ${accent} 55%, ${accent2} 100%)`,
    "--gradient-soft":   `linear-gradient(135deg, ${rgba(accent, 0.05)} 0%, ${rgba(accent2, 0.05)} 100%)`,
    "--gradient-subtle": `linear-gradient(135deg, ${rgba(accent, 0.06)} 0%, ${rgba(accent2, 0.06)} 100%)`,
    "--shadow-accent": `0 8px 28px ${rgba(accent, 0.32)}`,
    "--shadow-glow":   `0 0 0 3px ${rgba(accent, 0.12)}`,
  };
  const root = document.documentElement;
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
}
