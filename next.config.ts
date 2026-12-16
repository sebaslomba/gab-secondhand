import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
const supabase = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://*.supabase.co").replace(/\/$/, "");
const supabaseWs = supabase.replace(/^https/, "wss");

// Qué puede cargar la página: solo lo propio, las fotos y la base de Supabase y las estadísticas de Vercel.
// Si alguien lograra meter un script de otro sitio, el navegador no lo ejecuta.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabase} ${supabaseWs} https://va.vercel-scripts.com https://vitals.vercel-insights.com`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

// Encabezados de seguridad para todas las páginas.
const seguridad = [
  { key: "Content-Security-Policy", value: csp },
  // Ninguna otra web puede mostrar la tienda o el panel dentro de la suya.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Siempre por https.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: "geolocation=(), microphone=(), payment=(), usb=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Fotos de Supabase optimizadas y guardadas por Vercel (ver src/lib/foto.ts). 31 días en caché.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
    formats: ["image/webp"],
    qualities: [90],
    minimumCacheTTL: 2678400,
  },
  // Las direcciones viejas de Vercel mandan a la principal, así Google muestra gabsecondhand.com.
  async redirects() {
    return ["gab-secondhand.vercel.app", "gab-secondhand-sebaslombas-projects.vercel.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://www.gabsecondhand.com/:path*",
      permanent: true,
    }));
  },
  async headers() {
    return [{ source: "/:path*", headers: seguridad }];
  },
};

export default nextConfig;
