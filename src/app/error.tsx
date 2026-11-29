"use client";
import { useEffect } from "react";
import { waLink } from "@/lib/data";

// Si algo falla al cargar una página, se muestra esto en vez de una pantalla en blanco.
export default function ErrorPagina({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="view view-in">
      <section className="wrap hero notfound">
        <h1>Algo no <span className="brush">cargó bien.</span></h1>
        <p>Puede ser la conexión. Probá de nuevo en un momento.</p>
        <div className="notfound-acciones">
          <button type="button" className="big-cta" onClick={reset}>Probar de nuevo</button>
          <a href={waLink("Hola Gab! La web me mostró un error.")} target="_blank" rel="noopener">Escribinos por WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
