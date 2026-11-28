import { NextResponse } from "next/server";
import { db, dbLista } from "@/lib/db";

export const dynamic = "force-dynamic";

// Días que una prenda vendida se sigue mostrando en la tienda con "Vendida" antes de desaparecer.
const DIAS_VENDIDA_VISIBLE = 3;

// Catálogo con el estado actual de cada prenda (una reserva vencida ya viene como disponible).
export async function GET() {
  if (!dbLista) return NextResponse.json({ modo: "local" }, { status: 503 });
  const desde = new Date(Date.now() - DIAS_VENDIDA_VISIBLE * 864e5).toISOString();
  const [r, viejas] = await Promise.all([
    db("catalogo?select=*&order=creada.desc"),
    db(`prendas?select=id&estado=eq.vendida&vendida_en=lt.${encodeURIComponent(desde)}`),
  ]);
  if (!r.ok) return NextResponse.json({ error: "db" }, { status: 502 });
  // Si falta la columna vendida_en (no se corrió finanzas.sql), se muestran todas como antes.
  const ocultar = new Set<string>(viejas.ok ? (await viejas.json()).map((x: { id: string }) => x.id) : []);
  const prendas = (await r.json()).filter((x: { id: string }) => !ocultar.has(x.id));
  return NextResponse.json({ modo: "db", prendas }, { headers: { "Cache-Control": "no-store" } });
}
