"use client";
import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { slug, type Coleccion, type Prenda } from "@/lib/data";
import { Garment } from "@/components/Garment";
import { useStore } from "@/components/Store";

type Fila = { id: string; colecciones?: string[] | null };
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Pestañas temáticas de la tienda (ej. "Prendas navideñas"): crear, mostrar en el inicio, elegir prendas y eliminar. */
export function Colecciones({ lista, filas, prendas, onCambio, onNueva }: {
  // null: todavía no se corrió supabase/colecciones.sql.
  lista: Coleccion[] | null; filas: Fila[]; prendas: Prenda[]; onCambio: () => Promise<void>;
  // Abre "Nueva prenda" con esta colección ya marcada.
  onNueva: (id: string) => void;
}) {
  const sb = supabase()!;
  const { toast, sync } = useStore();
  const [nombre, setNombre] = useState("");
  const [enInicio, setEnInicio] = useState(true);
  const [creando, setCreando] = useState(false);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const listo = async (msg: string, dot = "") => { toast(msg, dot); await onCambio(); void sync(); };

  if (lista === null) {
    return (
      <section className="panel">
        <h2>Colecciones</h2>
        <p className="empty-row">Falta correr <b>supabase/colecciones.sql</b> en Supabase (SQL Editor). Después de eso ya podés crear colecciones.</p>
      </section>
    );
  }

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = nombre.trim();
    if (!n) return;
    if (lista.some(c => slug(c.nombre) === slug(n))) { toast(`Ya tenés una colección “${n}”`, "hold"); return; }
    setCreando(true);
    const { data, error } = await sb.from("colecciones")
      .insert({ nombre: n, en_inicio: enInicio, orden: Math.max(0, ...lista.map(c => c.orden + 1)) }).select("id").single();
    setCreando(false);
    if (error) { toast("No se pudo crear. Probá de nuevo.", "hold"); return; }
    setNombre(""); setAbierta(data.id); setBusca("");
    await listo(`Creaste “${n}”. Ahora elegí sus prendas`);
  };
  const cambiarInicio = async (c: Coleccion) => {
    const { error } = await sb.from("colecciones").update({ en_inicio: !c.en_inicio }).eq("id", c.id);
    await listo(error ? "No se pudo guardar." : !c.en_inicio ? `“${c.nombre}” se ve en el inicio` : `“${c.nombre}” ya no sale en el inicio`, error ? "hold" : "");
  };
  const eliminar = async (c: Coleccion) => {
    if (!window.confirm(`¿Eliminar la colección “${c.nombre}”? Las prendas no se borran: vuelven a “Todo” en la tienda.`)) return;
    const { error } = await sb.from("colecciones").delete().eq("id", c.id);
    if (abierta === c.id) setAbierta(null);
    await listo(error ? "No se pudo eliminar." : `Eliminaste “${c.nombre}”`, error ? "hold" : "");
  };
  const alternar = async (c: Coleccion, p: Prenda, dentro: boolean) => {
    const actual = filas.find(f => f.id === p.id)?.colecciones ?? [];
    const nuevas = dentro ? actual.filter(x => x !== c.id) : [...new Set([...actual, c.id])];
    const { error } = await sb.from("prendas").update({ colecciones: nuevas }).eq("id", p.id);
    await listo(error ? "No se pudo guardar." : dentro ? `Sacaste “${p.t}” de ${c.nombre}` : `Sumaste “${p.t}” a ${c.nombre}`, error ? "hold" : "");
  };

  return (
    <section className="panel colec-adm">
      <h2>Colecciones</h2>
      <p className="colec-adm-intro">Son pestañas temáticas en la tienda, como “Prendas navideñas”. Las prendas de una colección se ven solo en su pestaña, no en “Todo”. Si eliminás la colección, sus prendas vuelven a “Todo”.</p>
      <form className="new-item colec-nueva" onSubmit={crear}>
        <label>Nueva colección
          <input value={nombre} onChange={e => setNombre(e.target.value)} maxLength={40} placeholder="Ej: Prendas navideñas" />
        </label>
        <label className="check-line"><input type="checkbox" checked={enInicio} onChange={e => setEnInicio(e.target.checked)} />
          Mostrar también en el inicio<small className="env-hint">En la tienda siempre aparece como pestaña</small></label>
        <button className="cta" type="submit" disabled={creando || !nombre.trim()}>{creando ? "Creando…" : "Crear colección"}</button>
      </form>

      {lista.length === 0 && <p className="empty-row">Todavía no creaste colecciones.</p>}
      <div className="colec-lista">
        {lista.map(c => {
          const dentro = prendas.filter(p => filas.find(f => f.id === p.id)?.colecciones?.includes(c.id));
          const aLaVenta = dentro.filter(p => p.st !== "so").length;
          const abierto = abierta === c.id;
          return (
            <article className={`colec-card${abierto ? " open" : ""}`} key={c.id}>
              <header>
                <div>
                  <b>{c.nombre}</b>
                  <small>{aLaVenta} {aLaVenta === 1 ? "prenda a la venta" : "prendas a la venta"}{aLaVenta === 0 && " · no se muestra hasta que sumes una"}</small>
                </div>
                <label className="colec-switch">
                  <input type="checkbox" role="switch" checked={c.en_inicio} onChange={() => cambiarInicio(c)} />
                  <span aria-hidden="true" />En el inicio
                </label>
              </header>
              {dentro.length > 0 && !abierto && (
                <div className="colec-thumbs" aria-hidden="true">
                  {dentro.slice(0, 6).map(p => <div key={p.id} className="ph" style={{ ["--tint" as string]: p.bg }}><Garment it={p} /></div>)}
                  {dentro.length > 6 && <span>+{dentro.length - 6}</span>}
                </div>
              )}
              <button type="button" className="adm-add colec-nueva-prenda" onClick={() => onNueva(c.id)}><span aria-hidden="true">+</span>Nueva prenda en esta colección</button>
              <div className="colec-acc">
                <button type="button" className={`cta${abierto ? "" : " ghost"}`} onClick={() => { setAbierta(abierto ? null : c.id); setBusca(""); }}>{abierto ? "Listo" : "Elegir prendas"}</button>
                <button type="button" className="cta ghost" onClick={() => eliminar(c)}>Eliminar</button>
              </div>
              {abierto && <Elegir c={c} prendas={prendas} filas={filas} busca={busca} setBusca={setBusca} onToggle={alternar} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Elegir({ c, prendas, filas, busca, setBusca, onToggle }: {
  c: Coleccion; prendas: Prenda[]; filas: Fila[]; busca: string; setBusca: (v: string) => void;
  onToggle: (c: Coleccion, p: Prenda, dentro: boolean) => Promise<void>;
}) {
  const [ocupada, setOcupada] = useState<string | null>(null);
  const esta = (id: string) => !!filas.find(f => f.id === id)?.colecciones?.includes(c.id);
  // Las vendidas no se ofrecen; las que ya están en la colección van primero.
  const lista = useMemo(() => {
    const palabras = norm(busca).split(/\s+/).filter(Boolean);
    return prendas
      .filter(p => p.st !== "so" && palabras.every(w => norm(`${p.t} ${p.b} ${p.s} ${p.c} ${p.id}`).includes(w)))
      .sort((a, b) => Number(esta(b.id)) - Number(esta(a.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prendas, busca, c.id]);
  return (
    <div className="colec-elegir">
      <label className="adm-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar prenda…" aria-label="Buscar prenda" enterKeyHint="search" />
        {busca && <button type="button" aria-label="Borrar búsqueda" onClick={() => setBusca("")}>×</button>}
      </label>
      <p className="env-hint">Tocá una prenda para sumarla o sacarla. Se guarda al instante.</p>
      <div className="colec-grid">
        {lista.map(p => {
          const on = esta(p.id);
          return (
            <button type="button" key={p.id} className="colec-item" aria-pressed={on} disabled={ocupada === p.id}
              onClick={async () => { setOcupada(p.id); await onToggle(c, p, on); setOcupada(null); }}>
              <div className="ph" style={{ ["--tint" as string]: p.bg }}><Garment it={p} /></div>
              <span className="colec-check" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
              <small>{p.t}</small>
            </button>
          );
        })}
        {lista.length === 0 && <p className="env-hint">No hay prendas a la venta con esa búsqueda.</p>}
      </div>
    </div>
  );
}
