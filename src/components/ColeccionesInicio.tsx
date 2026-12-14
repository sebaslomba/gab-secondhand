"use client";
import Link from "next/link";
import { slug } from "@/lib/data";
import { Rack } from "./Rack";
import { useStore } from "./Store";

// Colecciones que Gab marcó "Mostrar en el inicio": título grande, sus prendas en vidriera y link a la pestaña de la tienda.
export function ColeccionesInicio() {
  const { items, colecciones } = useStore();
  const bloques = colecciones
    .filter(c => c.en_inicio)
    .map(c => ({ c, prendas: items.filter(i => i.st !== "so" && i.cols?.includes(c.id)).slice(0, 8) }))
    .filter(b => b.prendas.length > 0);
  if (!bloques.length) return null;
  return (
    <>
      {bloques.map(({ c, prendas }) => (
        <section className="colec-home" key={c.id} aria-labelledby={`colec-${c.id}`}>
          <div className="wrap colec-home-head">
            <div>
              <span className="colec-pill">Colección</span>
              <h2 id={`colec-${c.id}`}>{c.nombre}</h2>
            </div>
            <Link href={`/tienda?coleccion=${slug(c.nombre)}`} className="colec-ver">
              Ver todas
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
          <Rack prendas={prendas} label={c.nombre} />
        </section>
      ))}
    </>
  );
}
