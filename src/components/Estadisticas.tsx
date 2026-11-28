"use client";
import { Analytics } from "@vercel/analytics/next";

// Visitas anónimas con Vercel Analytics (sin cookies). El panel de Gab no se cuenta.
export function Estadisticas() {
  return <Analytics beforeSend={e => (new URL(e.url).pathname.startsWith("/admin") ? null : e)} />;
}
