// Las fotos se piden a través de Vercel (/_next/image) y no directo a Supabase:
// Vercel las achica al tamaño de la pantalla, las pasa a WebP y las guarda en su caché,
// así Supabase entrega cada foto una sola vez y no en cada visita (eso agotaba el "Cached Egress").
const ANCHOS = [384, 640, 828, 1080, 1200] as const; // tienen que estar en deviceSizes/imageSizes de next.config.ts

const optimizable = (u: string) => /^https:\/\/[^/]+\.supabase\.co\/storage\//.test(u);

export function fotoUrl(u: string, w: (typeof ANCHOS)[number] = 640) {
  return optimizable(u) ? `/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=90` : u;
}

export function fotoSrcSet(u: string, hasta: (typeof ANCHOS)[number] = 1200) {
  if (!optimizable(u)) return undefined;
  return ANCHOS.filter(w => w <= hasta).map(w => `${fotoUrl(u, w)} ${w}w`).join(", ");
}
