"use client";
import { useEffect, useRef } from "react";
import { useStore } from "./Store";

// Al entrar por el link de una prenda, abre su ficha apenas llega el catálogo.
export function AbrirPrenda({ id, titulo }: { id: string; titulo: string }) {
  const { items, open, toast } = useStore();
  const hecho = useRef(false);
  useEffect(() => {
    if (hecho.current || !items.length) return;
    hecho.current = true;
    // Las vendidas hace más de unos días ya no están en la tienda.
    if (items.some(i => i.id === id)) open(id);
    else toast(`${titulo} ya se vendió. Mirá lo que hay disponible.`);
  }, [items, id, titulo, open, toast]);
  return null;
}
