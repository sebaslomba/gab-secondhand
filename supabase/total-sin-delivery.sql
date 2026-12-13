-- Total de pedidos SIN delivery (el delivery se le paga al repartidor, no es ingreso de la tienda).
-- La web ya guarda los pedidos nuevos sin delivery. Esto corrige los pedidos que ya estaban cargados.
-- Se corre una vez en Supabase (SQL Editor). Se puede volver a correr sin problema.

update pedidos p
set total = s.suma
from (
  select pe.id, coalesce(sum(pr.precio), 0)::integer as suma
  from pedidos pe
  left join prendas pr on pr.id = any(pe.prendas)
  group by pe.id
) s
where s.id = p.id and s.suma > 0 and p.total <> s.suma;
