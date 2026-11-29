-- Seguridad antes del lanzamiento. Correr una vez en Supabase > SQL Editor. Se puede volver a correr.
-- 1) Freno a las reservas en masa: una misma conexión no puede bloquear la tienda mandando pedidos sin parar.
-- 2) Fotos: solo imágenes y de hasta 5 MB.
-- 3) Permisos cerrados por las dudas en las tablas privadas.

-- 1) Intentos de reserva (se guarda un resumen cifrado de la IP, nunca la IP en sí).
create table if not exists intentos_reserva (
  ip     text not null,
  creado timestamptz not null default now()
);
create index if not exists intentos_reserva_ip on intentos_reserva (ip, creado);
alter table intentos_reserva enable row level security;
revoke all on intentos_reserva from anon, authenticated;

-- Hasta 5 pedidos cada 10 minutos y 20 por día desde la misma conexión.
create or replace function permitir_reserva(p_ip text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_10 integer; v_dia integer;
begin
  delete from intentos_reserva where creado < now() - interval '2 days';
  select count(*) filter (where creado > now() - interval '10 minutes'), count(*)
    into v_10, v_dia
    from intentos_reserva where ip = p_ip and creado > now() - interval '1 day';
  if v_10 >= 5 or v_dia >= 20 then return false; end if;
  insert into intentos_reserva (ip) values (p_ip);
  return true;
end $$;
revoke all on function permitir_reserva(text) from public, anon, authenticated;
grant execute on function permitir_reserva(text) to service_role;

-- 2) Carpeta de fotos: solo imágenes, máximo 5 MB cada una.
update storage.buckets
  set file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
  where id = 'fotos';

-- 3) Tablas privadas: nadie que no sea admin (o el servidor) las puede tocar.
revoke all on prendas, pedidos, admins, gastos, etiquetas, dias_sin_envio from anon;
revoke all on admins from authenticated;
revoke all on function reservar_prendas(text[], text, integer, integer, uuid) from public, anon, authenticated;
