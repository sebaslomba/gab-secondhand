import { NextResponse } from "next/server";
import { dbLista } from "@/lib/db";
import { catalogoPublico } from "@/lib/catalogo";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!dbLista) return NextResponse.json({ modo: "local" }, { status: 503 });
  const prendas = await catalogoPublico();
  if (!prendas) return NextResponse.json({ error: "db" }, { status: 502 });
  return NextResponse.json({ modo: "db", prendas }, { headers: { "Cache-Control": "no-store" } });
}
