import type { Metadata } from "next";
import Link from "next/link";
import { waLink } from "@/lib/data";

export const metadata: Metadata = { title: "Página no encontrada · Gab Secondhand" };

export default function NoEncontrada() {
  return (
    <main className="view view-in">
      <section className="wrap hero notfound">
        <h1>Esta página <span className="brush">no existe.</span></h1>
        <p>Puede que el link esté mal escrito o que la prenda ya no esté. Lo que sí hay está en la tienda.</p>
        <div className="notfound-acciones">
          <Link href="/tienda" className="big-cta">
            Ir a la tienda
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
          <a href={waLink("Hola Gab! Entré a un link de la web que no funciona.")} target="_blank" rel="noopener">Escribinos por WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
