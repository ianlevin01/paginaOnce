// Configuración de la web que cambia según el sitio (variables de entorno de Vite, se fijan al construir).
// Si una variable no está cargada se usa el valor de la tienda principal (Oncepuntos), así que
// sin configurar nada la web se ve y funciona igual que siempre. Ver .env.example.
const env = import.meta.env;

// Identificador del sitio que viaja en cada pedido. Vacío = tienda principal (Oncepuntos).
export const SITE_ID    = (env.VITE_SITE_ID || "").trim().toLowerCase();
export const SITE_NAME  = env.VITE_SITE_NAME || "Oncepuntos";
export const LOGO_URL   = env.VITE_LOGO_URL || "";
export const HERO_IMAGE = env.VITE_HERO_IMAGE || "/banner.png";
// Nivel de precio (1 a 5) que muestra la tienda
export const PRICE_TIER = env.VITE_PRICE_TIER || "1";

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
export function applyTheme() {
  const accent = (env.VITE_COLOR_ACCENT || "").trim();
  if (!HEX.test(accent)) return;
  const accent2 = HEX.test((env.VITE_COLOR_ACCENT_2 || "").trim()) ? env.VITE_COLOR_ACCENT_2.trim() : accent;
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
