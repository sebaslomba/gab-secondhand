import { db, dbLista } from "./db";
import { PRENDAS, deFila, type Coleccion, type FilaCatalogo, type Prenda } from "./data";

// Lecturas del catálogo desde el servidor (link de cada prenda y sitemap).
export async function prendaPorId(id: string): Promise<Prenda | null> {
  if (!/^[\w-]{1,40}$/.test(id)) return null;
  if (!dbLista) return PRENDAS.find(p => p.id === id) ?? null;
  const r = await db(`catalogo?select=*&id=eq.${encodeURIComponent(id)}&limit=1`);
  if (!r.ok) return null;
  const [f] = (await r.json()) as FilaCatalogo[];
  return f ? deFila(f) : null;
}

export async function prendasALaVenta(): Promise<{ id: string; creada?: string }[]> {
  if (!dbLista) return PRENDAS.filter(p => p.st !== "so").map(p => ({ id: p.id }));
  const r = await db("catalogo?select=id,creada&estado=neq.vendida&order=creada.desc");
  return r.ok ? r.json() : [];
}

// Días que una prenda vendida se sigue mostrando en la tienda con "Vendida" antes de desaparecer.
const DIAS_VENDIDA_VISIBLE = 3;

// Catálogo público con el estado actual de cada prenda (una reserva vencida ya viene como disponible).
// null = sin base de datos o la base no respondió.
export async function catalogoPublico(): Promise<FilaCatalogo[] | null> {
  if (!dbLista) return null;
  const desde = new Date(Date.now() - DIAS_VENDIDA_VISIBLE * 864e5).toISOString();
  const [r, viejas] = await Promise.all([
    db("catalogo?select=*&order=creada.desc"),
    db(`prendas?select=id&estado=eq.vendida&vendida_en=lt.${encodeURIComponent(desde)}`),
  ]);
  if (!r.ok) return null;
  // Si falta la columna vendida_en (no se corrió finanzas.sql), se muestran todas como antes.
  const ocultar = new Set<string>(viejas.ok ? (await viejas.json()).map((x: { id: string }) => x.id) : []);
  return ((await r.json()) as FilaCatalogo[]).filter(x => !ocultar.has(x.id));
}

// Colecciones temáticas (pestañas de la tienda). [] si todavía no se corrió supabase/colecciones.sql.
export async function coleccionesPublicas(): Promise<Coleccion[]> {
  if (!dbLista) return [];
  const r = await db("colecciones?select=id,nombre,en_inicio,orden&order=orden.asc,creada.asc");
  return r.ok ? r.json() : [];
}
