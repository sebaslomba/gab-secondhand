"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BagIcon, CartIcon } from "./Icons";
import { useStore } from "./Store";

export function Nav() {
  const path = usePathname();
  const admin = path.startsWith("/admin");
  const { cart, openCart } = useStore();
  const n = cart.length;
  // El contador "salta" cada vez que se suma una prenda.
  const [bump, setBump] = useState(0);
  const prev = useRef(n);
  useEffect(() => { if (n > prev.current) setBump(b => b + 1); prev.current = n; }, [n]);
  return (
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="marca" aria-label="Gab Secondhand, inicio">
          <span className="gab">Gab</span><span className="sh" aria-hidden="true"><b>2nd</b>hand</span>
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
  );
}
