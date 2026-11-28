import type { MetadataRoute } from "next";
import { prendasALaVenta } from "@/lib/catalogo";
import { SITIO } from "@/lib/sitio";

export const dynamic = "force-dynamic";

// Páginas de la tienda y una por cada prenda que sigue a la venta, para que Google las encuentre.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const prendas = await prendasALaVenta().catch(() => []);
  return [
    { url: SITIO, changeFrequency: "daily", priority: 1 },
    { url: `${SITIO}/tienda`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITIO}/politicas`, changeFrequency: "monthly", priority: 0.3 },
    ...prendas.map(p => ({ url: `${SITIO}/prenda/${p.id}`, lastModified: p.creada, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
