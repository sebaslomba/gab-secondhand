-- Recordatorios por WhatsApp y reservas hechas fuera de la web (Instagram, WhatsApp, en persona).
-- Se corre una vez en Supabase (SQL Editor), después de envios.sql y estado-envio.sql. Se puede volver a correr.

alter table pedidos add column if not exists telefono text not null default '';
alter table pedidos add column if not exists confirmado_en timestamptz;   -- desde acá corren las 3 semanas
alter table pedidos add column if not exists recordado_en timestamptz;    -- último recordatorio que mandó Gab
alter table pedidos add column if not exists origen text not null default 'web';

-- Los pedidos ya confirmados toman como fecha la del pedido.
update pedidos set confirmado_en = creado where estado = 'confirmado' and confirmado_en is null;

-- Confirmar la venta ahora guarda cuándo se confirmó.
create or replace function confirmar_pedido(p_pedido uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'solo admin'; end if;
  update prendas set estado = 'vendida', reservada_hasta = null where pedido_id = p_pedido;
  update pedidos set estado = 'confirmado', confirmado_en = coalesce(confirmado_en, now()) where id = p_pedido;
end $$;

-- Reserva cargada a mano desde el panel: queda como venta confirmada, en "Reservado", igual que una de la web.
create or replace function pedido_manual(p_ids text[], p_cliente text, p_telefono text, p_zona text, p_envio integer, p_pago text default 'pendiente')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ids text[] := array(select distinct unnest(p_ids) order by 1);
  v_no text[];
  v_total integer;
  v_pedido uuid := gen_random_uuid();
  v_codigo text;
begin
  if not es_admin() then raise exception 'solo admin'; end if;
  if coalesce(array_length(v_ids, 1), 0) = 0 or array_length(v_ids, 1) > 30 then
    raise exception 'pedido vacío o demasiado grande';
  end if;

  perform 1 from prendas where id = any(v_ids) order by id for update;
  select array_agg(x.id order by x.id) into v_no
  from unnest(v_ids) as x(id) left join prendas p on p.id = x.id
  where p.id is null or estado_efectivo(p.estado, p.reservada_hasta) <> 'disponible';
  if v_no is not null then
    return jsonb_build_object('ok', false, 'no_disponibles', to_jsonb(v_no));
  end if;

  select sum(precio)::integer + greatest(coalesce(p_envio, 0), 0) into v_total from prendas where id = any(v_ids);
  loop
    v_codigo := upper(substr(md5(gen_random_uuid()::text), 1, 5));
    exit when not exists (select 1 from pedidos where codigo = v_codigo);
  end loop;

  insert into pedidos (id, codigo, prendas, zona, total, vence, estado, confirmado_en, cliente, telefono, origen, pago)
    values (v_pedido, v_codigo, v_ids, coalesce(p_zona, ''), v_total, now(), 'confirmado', now(),
            left(coalesce(p_cliente, ''), 80), left(coalesce(p_telefono, ''), 30), 'manual',
            case when p_pago = 'pagado' then 'pagado' else 'pendiente' end);
  update prendas set estado = 'vendida', reservada_hasta = null, pedido_id = v_pedido where id = any(v_ids);

  return jsonb_build_object('ok', true, 'pedido', v_pedido, 'codigo', v_codigo);
end $$;

revoke all on function pedido_manual(text[], text, text, text, integer, text) from public, anon;
grant execute on function pedido_manual(text[], text, text, text, integer, text) to authenticated;
