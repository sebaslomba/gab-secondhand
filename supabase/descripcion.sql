-- Descripción opcional de cada prenda (se carga desde el panel y se ve en la ficha).
-- Se corre una vez en Supabase (SQL Editor). Se puede volver a correr sin problema.

alter table prendas add column if not exists descripcion text;

-- La vista pública suma la descripción (al final, para no romper las columnas que ya tenía).
create or replace view catalogo with (security_invoker = false) as
  select id, titulo, marca, talle, precio, categoria, condicion, dibujo, color, fondo,
         estado_efectivo(estado, reservada_hasta) as estado,
         case when estado = 'reservada' and reservada_hasta > now() then reservada_hasta end as reservada_hasta,
         creada, fotos, precio_antes, descripcion
  from prendas;
grant select on catalogo to anon, authenticated;
