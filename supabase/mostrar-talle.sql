-- Opción por prenda para ocultar el talle en las tarjetas de la tienda y el inicio (en la ficha se ve siempre).
-- Se corre una vez en Supabase (SQL Editor). Se puede volver a correr sin problema.

alter table prendas add column if not exists mostrar_talle boolean not null default true;

-- La vista pública suma la columna (al final, para no romper las que ya tenía).
create or replace view catalogo with (security_invoker = false) as
  select id, titulo, marca, talle, precio, categoria, condicion, dibujo, color, fondo,
         estado_efectivo(estado, reservada_hasta) as estado,
         case when estado = 'reservada' and reservada_hasta > now() then reservada_hasta end as reservada_hasta,
         creada, fotos, precio_antes, descripcion, mostrar_talle
  from prendas;
grant select on catalogo to anon, authenticated;
