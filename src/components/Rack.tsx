"use client";
import { enOferta, gs, type Prenda } from "@/lib/data";
import { Garment } from "./Garment";
import { useStore } from "./Store";

// Destacadas en formato "vidriera": tarjetas con arco en carrusel. No depende del ángulo ni del encuadre de la foto.
// Sin "prendas": las primeras disponibles. Con "prendas": las de una colección (inicio).
export function Rack({ prendas, label = "Destacadas" }: { prendas?: Prenda[]; label?: string }) {
  const { items, colecciones, open } = useStore();
  // Las destacadas no repiten prendas de colecciones: esas salen en su propio bloque.
  const picks = prendas ?? items.filter(i => i.st === "av" && !i.cols?.some(id => colecciones.some(c => c.id === id))).slice(0, 6);
  return (
    <section className="rackband" aria-label={label}>
      <div className="hangers">
        {picks.map((it, k) => (
          <button key={it.id} className="hanger" style={{ ["--i" as string]: k }} onClick={() => open(it.id)}
            aria-label={`${it.t}, ${it.sinTalle ? "" : `talle ${it.s}, `}${gs(it.p)} guaraníes`}>
            <div className="glass">
              <div className="ph" style={{ ["--tint" as string]: it.bg }}><Garment it={it} />
                {enOferta(it) && <span className="sale-tag">Oferta</span>}</div>
              <div className={`meta${enOferta(it) ? " is-sale" : ""}`}><b>{gs(it.p)}{enOferta(it) && <s>{gs(it.pa!)}</s>}</b>{!it.sinTalle && <small>Talle {it.s}</small>}</div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
