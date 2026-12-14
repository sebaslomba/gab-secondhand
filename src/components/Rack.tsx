"use client";
import type { Prenda } from "@/lib/data";
import { ProductCard } from "./ProductCard";
import { useStore } from "./Store";

// Destacadas del inicio en carrusel, con las mismas tarjetas del catálogo de la tienda.
// Sin "prendas": las primeras disponibles. Con "prendas": las de una colección (inicio).
export function Rack({ prendas, label = "Destacadas" }: { prendas?: Prenda[]; label?: string }) {
  const { items, colecciones } = useStore();
  // Las destacadas no repiten prendas de colecciones: esas salen en su propio bloque.
  const picks = prendas ?? items.filter(i => i.st === "av" && !i.cols?.some(id => colecciones.some(c => c.id === id))).slice(0, 6);
  return (
    <section className="rackband" aria-label={label}>
      <div className="hangers">
        {picks.map((it, k) => (
          <div key={it.id} className="hanger" style={{ ["--i" as string]: k }}>
            <ProductCard it={it} index={k} animate={false} />
          </div>
        ))}
      </div>
    </section>
  );
}
