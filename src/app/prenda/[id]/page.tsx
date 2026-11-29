import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TiendaVista } from "@/components/TiendaVista";
import { AbrirPrenda } from "@/components/AbrirPrenda";
import { prendaPorId } from "@/lib/catalogo";
import { gs } from "@/lib/data";
import { NOMBRE, SITIO, compartir } from "@/lib/sitio";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

// Link propio de cada prenda: muestra la tienda con la ficha abierta y arma la vista previa para WhatsApp.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const it = await prendaPorId((await params).id);
  if (!it) return { title: `Prenda no encontrada · ${NOMBRE}` };
  const titulo = `${it.t} · Talle ${it.s} · ${NOMBRE}`;
  const desc = `Gs. ${gs(it.p)} · ${[it.b, it.cond].filter(Boolean).join(" · ")}${it.st === "so" ? " · Vendida" : ""}${it.desc ? `. ${it.desc}` : ""}`.slice(0, 200);
  const foto = it.fotos?.[0];
  return {
    title: titulo, description: desc, alternates: { canonical: `/prenda/${it.id}` },
    ...compartir(titulo, desc, foto ? { url: foto, width: 1200, height: 1600, alt: it.t } : undefined),
  };
}

export default async function Prenda({ params }: Props) {
  const it = await prendaPorId((await params).id);
  if (!it) notFound();
  const datos = {
    "@context": "https://schema.org", "@type": "Product", name: it.t, sku: it.id,
    brand: it.b ? { "@type": "Brand", name: it.b } : undefined, category: it.c, description: it.desc,
    image: it.fotos?.length ? it.fotos : [`${SITIO}/og.jpg`], itemCondition: "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer", price: it.p, priceCurrency: "PYG", url: `${SITIO}/prenda/${it.id}`,
      itemCondition: "https://schema.org/UsedCondition", seller: { "@type": "Organization", name: NOMBRE },
      // Sin cambios ni devoluciones; envíos solo dentro de Paraguay (ver /politicas).
      hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "PY", returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted" },
      shippingDetails: { "@type": "OfferShippingDetails", shippingDestination: { "@type": "DefinedRegion", addressCountry: "PY" } },
      availability: it.st === "av" ? "https://schema.org/InStock" : it.st === "ho" ? "https://schema.org/LimitedAvailability" : "https://schema.org/SoldOut",
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />
      <TiendaVista />
      <AbrirPrenda id={it.id} titulo={it.t} />
    </>
  );
}
