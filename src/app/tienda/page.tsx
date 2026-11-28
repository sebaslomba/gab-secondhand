import type { Metadata } from "next";
import { TiendaVista } from "@/components/TiendaVista";
import { compartir } from "@/lib/sitio";

const t = "Tienda · Gab Secondhand";
const d = "Todas las prendas disponibles: remeras, vestidos, pantalones, abrigos y más. Ropa de segunda mano, cada prenda es única.";
export const metadata: Metadata = { title: t, description: d, alternates: { canonical: "/tienda" }, ...compartir(t, d) };

export default function Tienda() {
  return <TiendaVista />;
}
