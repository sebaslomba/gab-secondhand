import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Bricolage_Grotesque, Inter, Kaushan_Script } from "next/font/google";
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
import { catalogoPublico } from "@/lib/catalogo";
import { INSTAGRAM, TIKTOK, WHATSAPP } from "@/lib/data";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "600", "800"], variable: "--font-bricolage" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });
const kaushan = Kaushan_Script({ subsets: ["latin"], weight: "400", variable: "--font-kaushan" });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: NOMBRE,
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  ...compartir(`${NOMBRE} · Ropa de segunda mano`, DESCRIPCION),
  icons: {
    icon: [
      { url: "/gab-icon.png?v=2", type: "image/png", sizes: "32x32" },
      { url: "/gab-favicon.ico?v=2", sizes: "any" },
    ],
    shortcut: "/gab-favicon.ico?v=2",
    apple: "/apple-icon.png?v=2",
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
export const viewport: Viewport = { themeColor: "#F5F0E6", viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Cada visita arma la página con el estado real de las prendas (no una copia vieja del momento del deploy).
  await connection();
  return (
    <html lang="es-PY" className={`${bricolage.variable} ${inter.variable} ${kaushan.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tienda).replace(/</g, "\\u003c") }} />
        <StoreProvider inicial={await catalogoPublico().catch(() => null)}>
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
