import { db, dbLista } from "./db";
import { PRENDAS, deFila, type FilaCatalogo, type Prenda } from "./data";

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
