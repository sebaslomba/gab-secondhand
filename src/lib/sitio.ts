import type { Metadata } from "next";

// Dirección pública de la tienda, para los links que se comparten, el sitemap y Google.
// Si algún día hay dominio propio, se carga en NEXT_PUBLIC_SITE_URL y listo.
export const SITIO = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://gab-secondhand.vercel.app");

export const NOMBRE = "Gab Secondhand";
export const DESCRIPCION = "Ropa de segunda mano de la mejor calidad, con envíos seguros en Asunción y todo Paraguay. Cada prenda es única.";

// Vista previa al compartir el link (WhatsApp, Instagram, Facebook).
export const OG_IMAGEN = { url: "/og.jpg", width: 1200, height: 630, alt: "Gab Secondhand, ropa de segunda mano" };
export function compartir(titulo: string, descripcion: string, imagen: { url: string; width?: number; height?: number; alt?: string } = OG_IMAGEN): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: { type: "website", locale: "es_PY", siteName: NOMBRE, title: titulo, description: descripcion, images: [imagen] },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [imagen.url] },
  };
}
