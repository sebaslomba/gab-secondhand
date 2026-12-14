import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/Store";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProductSheet } from "@/components/ProductSheet";
import { CartSheet } from "@/components/CartSheet";
import { Toast } from "@/components/Toast";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { Estadisticas } from "@/components/Estadisticas";
import { DESCRIPCION, NOMBRE, SITIO, compartir } from "@/lib/sitio";
import { catalogoPublico, coleccionesPublicas } from "@/lib/catalogo";
import { INSTAGRAM, TIKTOK, WHATSAPP } from "@/lib/data";

// Fuentes del rebranding "2nd fucsia" (Google Fonts, licencia SIL Open Font License: uso comercial libre).
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: NOMBRE,
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  ...compartir(`${NOMBRE} · Ropa de segunda mano`, DESCRIPCION),
  icons: {
    icon: [
      { url: "/icono-g.png", type: "image/png", sizes: "192x192" },
      { url: "/icono-g.ico", sizes: "any" },
    ],
    shortcut: "/icono-g.ico",
    apple: "/apple-icon.png?v=6",
  },
  // Código de Google Search Console (se carga en Vercel como NEXT_PUBLIC_GOOGLE_VERIFICATION).
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } : undefined,
};

// Ficha de la tienda para Google: nombre, logo, redes y WhatsApp.
const tienda = {
  "@context": "https://schema.org", "@type": "OnlineStore", name: NOMBRE, url: SITIO, logo: `${SITIO}/logo.png`,
  description: DESCRIPCION, telephone: `+${WHATSAPP}`, sameAs: [INSTAGRAM, TIKTOK],
  areaServed: { "@type": "Country", name: "Paraguay" },
};
export const viewport: Viewport = { themeColor: "#FAF7F4", viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Cada visita arma la página con el estado real de las prendas (no una copia vieja del momento del deploy).
  await connection();
  return (
    <html lang="es-PY" className={`${anton.variable} ${archivo.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tienda).replace(/</g, "\\u003c") }} />
        <StoreProvider inicial={await catalogoPublico().catch(() => null)} colecciones={await coleccionesPublicas().catch(() => [])}>
          <div className="bgfx" aria-hidden="true" />
          <Nav />
          {children}
          <Footer />
          <WhatsAppFab />
          <ProductSheet />
          <CartSheet />
          <Toast />
          <Estadisticas />
        </StoreProvider>
      </body>
    </html>
  );
}
