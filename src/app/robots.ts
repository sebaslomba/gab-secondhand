import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

export default function robots(): MetadataRoute.Robots {
  return {
    // /api/catalogo queda abierto: Google lo usa al cargar la tienda para ver el estado de las prendas.
    rules: { userAgent: "*", allow: ["/", "/api/catalogo"], disallow: ["/admin", "/api/"] },
    sitemap: `${SITIO}/sitemap.xml`,
  };
}
