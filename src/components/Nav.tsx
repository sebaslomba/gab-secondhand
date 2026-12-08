"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BagIcon, CartIcon } from "./Icons";
import { useStore } from "./Store";
import { RESERVA_MIN } from "@/lib/data";

export function Nav() {
  const path = usePathname();
  const admin = path.startsWith("/admin");
  const { cart, openCart } = useStore();
  const n = cart.length;
  // El contador "salta" cada vez que se suma una prenda.
  const [bump, setBump] = useState(0);
  const prev = useRef(n);
  useEffect(() => { if (n > prev.current) setBump(b => b + 1); prev.current = n; }, [n]);
  // Franja de envíos: solo en el inicio; se va apenas se scrollea y vuelve al llegar arriba del todo.
  const inicio = path === "/";
  const [franjaFuera, setFranjaFuera] = useState(false);
  useEffect(() => {
    if (!inicio) return;
    const check = () => {
      const y = window.scrollY;
      if (y > 4) setFranjaFuera(true);
      else if (y <= 0) setFranjaFuera(false);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [inicio]);
  return (
    <>
    {inicio && (
      <div className={`franja${franjaFuera ? " fuera" : ""}`} aria-hidden={franjaFuera || undefined}>
        <div><p>
          <svg className="franja-ico" viewBox="1 3 27.5 15" aria-hidden="true">
            <path d="M2 7h6M4 11h5M2 15h6" />
            <rect x="11" y="3" width="17" height="15" rx="2.5" />
            <path className="cinta" d="M17.5 3v6.5l2-1.3 2 1.3V3" />
            <path className="tapa" d="M11 8.5h17" />
          </svg>
          Te abrimos WhatsApp con tu pedido listo para mandar. Las prendas quedan apartadas para vos {RESERVA_MIN} minutos.
        </p></div>
      </div>
    )}
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="marca" aria-label="Gab Secondhand, inicio">
          <Image src="/marca.png" alt="Gab 2nd Hand" width={514} height={200} priority unoptimized />
        </Link>
        <nav className="nav-links" aria-label="Principal">
          {admin ? (
            <Link href="/">Salir del panel</Link>
          ) : (
            <Link href="/tienda" className="shop-btn" aria-current={path === "/tienda" ? "page" : undefined}>
              <BagIcon />Tienda
            </Link>
          )}
        </nav>
        {!admin && (
          <button type="button" className={`cart-btn${bump ? " bump" : ""}`} key={`c${bump}`} onClick={openCart}
            aria-label={n ? `Carrito, ${n} ${n === 1 ? "prenda" : "prendas"}` : "Carrito vacío"}>
            <CartIcon />
            {n > 0 && <span className="badge" key={bump}>{n}</span>}
          </button>
        )}
      </div>
    </header>
    </>
  );
}
