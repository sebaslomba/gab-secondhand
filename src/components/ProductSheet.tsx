"use client";
import { useEffect, useState } from "react";
import { ESTADO_LABEL, enOferta, gs } from "@/lib/data";
import { Garment } from "./Garment";
import { useStore } from "./Store";

export function ProductSheet() {
  const { items, openId, close, toast, inCart, addToCart, openCart, reserved } = useStore();
  const it = items.find(i => i.id === openId) ?? null;
  const [last, setLast] = useState(it);
  if (it && it !== last) setLast(it);
  const shown = it ?? last;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [close]);

  const isOpen = !!it;
  const mine = !!shown && !!reserved?.ids.includes(shown.id);
  const added = !!shown && inCart(shown.id);
  const [lab, cls] = mine ? ["Reservada para vos", "hold"] : ESTADO_LABEL[shown?.st ?? "av"];

  // Link propio de la prenda: en el celular abre el menú de compartir (WhatsApp, Instagram…), en la compu lo copia.
  const compartir = async () => {
    if (!shown) return;
    const url = `${location.origin}/prenda/${shown.id}`;
    const data = { title: `${shown.t} · Gab Secondhand`, text: `${shown.t}, talle ${shown.s}, Gs. ${gs(shown.p)}`, url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(url);
      toast("Link copiado. Pegalo donde quieras.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast(url);
    }
  };

  const agregar = () => {
    if (!shown) return;
    addToCart(shown.id);
    close();
    toast(`${shown.t} se sumó a tu carrito.`);
  };

  // Pagar: suma la prenda (si no estaba) y abre el carrito para mandar el pedido.
  const pagar = () => {
    if (!shown) return;
    if (!added) addToCart(shown.id);
    openCart();
  };

  return (
    <>
      <div className={`scrim${isOpen ? " open" : ""}`} onClick={close} />
      <div className={`sheet${isOpen ? " open" : ""}`} role="dialog" aria-modal="true" aria-labelledby="s-title" aria-hidden={!isOpen} inert={!isOpen}>
        {shown && (
          <>
            <button type="button" className="s-close" onClick={close} aria-label="Cerrar">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <div className="s-body">
              <div className="grabber" />
              <div className="s-grid">
                <div className="ph s-photo" style={{ ["--tint" as string]: shown.bg }}>
                  <Garment it={shown} todas />
                  <span className="status"><i className={`dot ${cls}`} />{lab}</span>
                  <span className="talle">{shown.s}</span>
                </div>
                <div className="s-info">
                  <div className="s-head">
                    <h3 id="s-title">{shown.t}</h3>
                    <button type="button" className="share-btn" onClick={compartir} aria-label="Compartir" title="Compartir">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
                    </button>
                  </div>
                  <div className="facts">{shown.b && <span>{shown.b}</span>}<span>Talle {shown.s}</span><span>{shown.cond}</span><span>{shown.id}</span></div>
                  <div className="price"><small>Gs.</small>{gs(shown.p)}{enOferta(shown) && <s className="was">{gs(shown.pa!)}</s>}</div>
                  {shown.desc && (
                    <p className="s-desc">{shown.desc}</p>
                  )}
                  {shown.st === "ho" && !mine && (
                    <p className="demo-note" style={{ textAlign: "left" }}>Otra persona la reservó. Si no se confirma el pago, vuelve a estar disponible.</p>
                  )}
                  {added && shown.st !== "so" && (
                    <p className="in-cart-note">{mine ? "Está en tu pedido reservado." : "Ya está en tu carrito."}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="s-foot">
              {mine || shown.st === "av" ? (
                <>
                  <button
                    type="button"
                    className={`cart-add${added ? " in" : ""}`}
                    onClick={added ? openCart : agregar}
                    aria-label={added ? "Ver carrito" : "Agregar al carrito"}
                    title={added ? "Ya está en tu carrito" : "Agregar al carrito"}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20 8H6.2" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></svg>
                    <i aria-hidden="true">{added ? (
                      <svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12" /></svg>
                    )}</i>
                  </button>
                  <button type="button" className="cta pay" onClick={pagar}>Pagar</button>
                </>
              ) : (
                <button className="cta" disabled>{shown.st === "ho" ? "Reservada" : "Ya se vendió"}</button>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
