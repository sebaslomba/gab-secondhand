-- Colecciones: pestañas temáticas que Gab crea y borra desde el panel (ej. "Prendas navideñas").
-- Cada prenda puede estar en varias colecciones. Las que tienen "en_inicio" se muestran también en la página de inicio.
-- Se corre una vez en Supabase (SQL Editor). Se puede volver a correr sin problema.

create table if not exists colecciones (
  id        uuid primary key default gen_random_uuid(),
  nombre    text not null check (length(trim(nombre)) between 1 and 40),
  en_inicio boolean not null default false,
  orden     integer not null default 0,
  creada    timestamptz not null default now()
);

alter table prendas add column if not exists colecciones uuid[] not null default '{}';

-- Al borrar una colección, se saca de las prendas que la tenían (las prendas no se borran).
create or replace function quitar_coleccion_de_prendas() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update prendas set colecciones = array_remove(colecciones, old.id) where old.id = any(colecciones);
  return old;
end $$;
drop trigger if exists colecciones_borrada on colecciones;
create trigger colecciones_borrada after delete on colecciones for each row execute function quitar_coleccion_de_prendas();

-- Solo la cuenta admin edita; cualquiera puede ver las colecciones (son públicas en la tienda).
alter table colecciones enable row level security;
drop policy if exists admin_colecciones on colecciones;
create policy admin_colecciones on colecciones for all using (es_admin()) with check (es_admin());
drop policy if exists ver_colecciones on colecciones;
create policy ver_colecciones on colecciones for select using (true);
revoke all on colecciones from anon;
grant select on colecciones to anon;
grant select, insert, update, delete on colecciones to authenticated;

-- La vista pública suma las colecciones de cada prenda (al final, para no romper las columnas que ya tenía).
create or replace view catalogo with (security_invoker = false) as
  select id, titulo, marca, talle, precio, categoria, condicion, dibujo, color, fondo,
         estado_efectivo(estado, reservada_hasta) as estado,
         case when estado = 'reservada' and reservada_hasta > now() then reservada_hasta end as reservada_hasta,
         creada, fotos, precio_antes, descripcion, mostrar_talle, colecciones
  from prendas;
grant select on catalogo to anon, authenticated;
