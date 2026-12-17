# Graph Report - gab-secondhand  (2026-12-17)

## Corpus Check
- 70 files · ~30,900 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .ico 2, (none) 1)

## Summary
- 388 nodes · 886 edges · 16 communities (12 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a83716c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AdminPanel.tsx
- data.ts
- app/layout.tsx
- Envios.tsx
- CartSheet.tsx
- package.json
- Garment
- EditorFoto.tsx
- compilerOptions
- Ctx
- next.config.ts
- Base de datos (Supabase)
- AGENTS.md
- Gab Secondhand
- Group
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `useStore()` - 31 edges
2. `Panel()` - 29 edges
3. `gs()` - 28 edges
4. `next` - 20 edges
5. `Garment()` - 19 edges
6. `supabase()` - 19 edges
7. `CartSheet()` - 18 edges
8. `Envios()` - 18 edges
9. `react` - 17 edges
10. `Finanzas()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `compartir()` --calls--> `gs()`  [EXTRACTED]
  src/components/ProductSheet.tsx → src/lib/data.ts
- `POST()` --calls--> `db()`  [EXTRACTED]
  src/app/api/reservar/route.ts → src/lib/db.ts
- `ErrorPagina()` --calls--> `waLink()`  [EXTRACTED]
  src/app/error.tsx → src/lib/data.ts
- `RootLayout()` --calls--> `CartSheet()`  [EXTRACTED]
  src/app/layout.tsx → src/components/CartSheet.tsx
- `RootLayout()` --calls--> `Footer()`  [EXTRACTED]
  src/app/layout.tsx → src/components/Footer.tsx

## Import Cycles
- None detected.

## Communities (16 total, 4 thin omitted)

### Community 0 - "AdminPanel.tsx"
Cohesion: 0.07
Nodes (50): A_ESTADO, Anotar(), guardar(), num(), aPrenda(), comprimir(), CONCEPTOS, corta() (+42 more)

### Community 1 - "data.ts"
Cohesion: 0.08
Nodes (42): react, Home(), Prenda(), Tienda(), AbrirPrenda(), A_ESTADO, OPCIONES, VENTAS_PREVIAS (+34 more)

### Community 2 - "app/layout.tsx"
Cohesion: 0.07
Nodes (37): @vercel/analytics@^2.0.1, next, @vercel/analytics, metadata, dynamic, GET(), Body, dynamic (+29 more)

### Community 3 - "Envios.tsx"
Cohesion: 0.08
Nodes (38): Admin(), AdminDemo(), AdminPanel(), Ingreso(), Calendario(), deIso(), DIAS, DIAS_GUARDA (+30 more)

### Community 4 - "CartSheet.tsx"
Cohesion: 0.10
Nodes (24): ErrorPagina(), metadata, NoEncontrada(), Politicas(), CartSheet(), enviar(), mine(), ok() (+16 more)

### Community 5 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, next@16.4.6, react@19.1.10, react-dom@19.1.10, @supabase/supabase-js@^2.119.2, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+22 more)

### Community 6 - "Garment"
Cohesion: 0.14
Nodes (18): Colecciones(), alternar(), cambiarInicio(), crear(), eliminar(), listo(), Elegir(), Fila (+10 more)

### Community 7 - "EditorFoto.tsx"
Cohesion: 0.16
Nodes (14): Ajustes, AJUSTES_INICIALES, cargar(), clamp(), dibujar(), EditorFoto(), guardar(), mover() (+6 more)

### Community 8 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "next.config.ts"
Cohesion: 0.33
Nodes (5): csp, nextConfig, seguridad, supabase, supabaseWs

### Community 11 - "Base de datos (Supabase)"
Cohesion: 0.33
Nodes (5): Base de datos (Supabase), Cómo funciona la reserva, Dar acceso al panel (/admin), Recordatorios por WhatsApp, Seguridad (antes de lanzar)

### Community 12 - "AGENTS.md"
Cohesion: 0.50
Nodes (3): graphify, graphify, This is NOT the Next.js you know

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `app/layout.tsx` to `data.ts`, `next.config.ts`, `CartSheet.tsx`, `package.json`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `AdminPanel.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07017543859649122 - nodes in this community are weakly interconnected._
- **Why does `react` connect `data.ts` to `AdminPanel.tsx`, `Envios.tsx`, `CartSheet.tsx`, `package.json`, `Garment`, `EditorFoto.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07987012987012987 - nodes in this community are weakly interconnected._
- **Why does `useStore()` connect `data.ts` to `AdminPanel.tsx`, `app/layout.tsx`, `Envios.tsx`, `CartSheet.tsx`, `Garment`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `app/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07003367003367003 - nodes in this community are weakly interconnected._
- **Should `Envios.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07673469387755102 - nodes in this community are weakly interconnected._