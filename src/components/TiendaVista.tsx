"use client";
import { useEffect, useRef, useState } from "react";
import { CATEGORIAS, TALLES, slug } from "@/lib/data";
import { useStore } from "@/components/Store";
import { ProductCard } from "@/components/ProductCard";
import { Filters } from "@/components/Filters";
import { BackToTop } from "@/components/BackToTop";

export function TiendaVista() {
  const { items, colecciones } = useStore();
  // Pestaña de colección elegida (id) o null = todo el catálogo. Se puede entrar con /tienda?coleccion=nombre.
  const [colec, setColec] = useState<string | null>(null);
  const [cat, setCat] = useState("Todo");
  const [size, setSize] = useState<string | null>(null);
  const [anim, setAnim] = useState(0);
  const head = useRef<HTMLElement>(null);

  // Solo se muestran las pestañas que tienen alguna prenda a la venta.
  const tabs = colecciones.filter(c => items.some(i => i.st !== "so" && i.cols?.includes(c.id)));
  const activa = tabs.find(c => c.id === colec) ?? null;
  const enColeccion = (i: { cols?: string[] }) => !!i.cols?.some(id => colecciones.some(c => c.id === id));
  const list = items
    // Las prendas de una colección se ven solo en su pestaña, no en "Todo" (pedido de Sebas).
    .filter(i => (activa ? i.cols?.includes(activa.id) : !enColeccion(i)) && (cat === "Todo" || i.c === cat) && (!size || i.s === size))
    .sort((a, b) => Number(a.st === "so") - Number(b.st === "so"));
  const filtered = cat !== "Todo" || !!size || !!activa;
  const n = list.filter(i => i.st !== "so").length;
  const what = cat === "Todo" ? "prendas" : cat.toLowerCase();

  const change = (fn: () => void) => {
    fn(); setAnim(a => a + 1);
    const top = head.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) head.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // ?coleccion=prendas-navidenas abre esa pestaña (link del inicio o compartido por WhatsApp).
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("coleccion");
    const c = q && colecciones.find(x => slug(x.nombre) === q);
    if (c) queueMicrotask(() => setColec(c.id));
  }, [colecciones]);
  const elegir = (id: string | null) => change(() => {
    setColec(id);
    const c = colecciones.find(x => x.id === id);
    history.replaceState(null, "", c ? `/tienda?coleccion=${slug(c.nombre)}` : "/tienda");
  });

  return (
    <>
    <main className="view">
      <section className="wrap shop" id="catalogo" ref={head}>
        <div className="shop-head">
          <div>
            <h1 className="rise">{!filtered ? "Recién llegadas" : `${activa ? activa.nombre : cat === "Todo" ? "Todo" : cat}${activa && cat !== "Todo" ? `, ${cat.toLowerCase()}` : ""}${size ? `, talle ${size}` : ""}`}</h1>
            <p className="result rise" style={{ ["--d" as string]: 1 }}>{!filtered ? "Tocá una prenda para verla de cerca y sumarla al carrito." : `${n} ${n === 1 ? "prenda disponible" : "prendas disponibles"}`}</p>
          </div>
        </div>
        {tabs.length > 0 && (
          <div className="colec-tabs rise" role="tablist" aria-label="Colecciones" style={{ ["--d" as string]: 2 }}>
            <button type="button" role="tab" aria-selected={!activa} onClick={() => elegir(null)}>Todo</button>
            {tabs.map(c => (
              <button type="button" role="tab" key={c.id} aria-selected={activa?.id === c.id} onClick={() => elegir(c.id)}>{c.nombre}</button>
            ))}
          </div>
        )}
        <div className="rise" style={{ ["--d" as string]: 2 }}>
        <Filters groups={[
          { key: "cat", label: "Tipo de ropa", value: cat, active: cat !== "Todo", options: CATEGORIAS, selected: cat,
            onPick: v => change(() => setCat(v)) },
          { key: "size", label: "Talle", value: size ?? "Todos", active: !!size, options: TALLES, selected: size,
            onPick: v => change(() => setSize(size === v ? null : v)), onClear: () => change(() => setSize(null)) },
        ]} />
        </div>
        {/* Al entrar, las tarjetas aparecen en cascada después del título y los filtros; al filtrar, arrancan enseguida. */}
        <div className="grid" key={anim} style={{ ["--d0" as string]: anim ? "0ms" : "240ms" }}>
          {list.length ? list.map((it, k) => <ProductCard key={it.id} it={it} index={k} animate />) : (
            size ? <div className="empty">
              <b>No hay {what} en talle {size}</b>
              <span>Sacá el talle para ver {cat === "Todo" ? "todo" : `todas las ${what}`}, o escribinos y te avisamos cuando entre una.</span>
              <button type="button" onClick={() => change(() => setSize(null))}>Ver todos los talles</button>
            </div> : (
            <div className="empty">
              <b>No hay {what} en {activa?.nombre ?? "la tienda"}</b>
              <span>Mirá el resto de la colección, o escribinos y te avisamos cuando entre una.</span>
              <button type="button" onClick={() => change(() => setCat("Todo"))}>Ver toda la colección</button>
            </div>
          ))}
        </div>
      </section>
    </main>
    {/* fuera de <main>: su animación con transform haría que position:fixed quede relativo a la vista */}
    <BackToTop />
    </>
  );
}
