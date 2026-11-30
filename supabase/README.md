# Base de datos (Supabase)

1. Crear el proyecto desde Vercel → Storage → Supabase (región São Paulo) y conectarlo a `gab-secondhand`. Vercel carga solo las variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, etc.).
2. En Supabase → SQL Editor, correr `schema.sql` y después `seed.sql` (prendas de ejemplo).
3. Redeploy en Vercel. Desde ahí la web lee los estados de la base y reserva por el servidor.

Sin esas variables, la web sigue funcionando como antes (estados guardados en cada navegador).

## Cómo funciona la reserva

- `prendas.estado`: `disponible`, `reservada` o `vendida`. Una reserva vencida (`reservada_hasta` pasada) cuenta como disponible.
- `reservar_prendas(ids, zona, envio, minutos, anterior)` bloquea las filas y reserva **todas o ninguna**. Si alguna ya no está libre, devuelve cuáles.
- El navegador nunca escribe en la base: llama a `/api/reservar`, que usa la clave privada en el servidor.
- `confirmar_pedido` / `cancelar_pedido` son para el backoffice (requieren usuario en la tabla `admins`).

## Dar acceso al panel (/admin)

1. Supabase → Authentication → URL Configuration → Site URL: `https://gab-secondhand.vercel.app` (y agregar `https://gab-secondhand.vercel.app/admin` en Redirect URLs).
2. Authentication → Users → Add user → el email de Gab (y el tuyo para probar).
3. SQL Editor: `insert into admins select id from auth.users where email in ('email-de-gab@...');`
4. Opcional, para que el email traiga código además del link: Authentication → Email Templates → Magic Link, agregar `{{ .Token }}` al texto.

## Seguridad (antes de lanzar)

- Correr `seguridad.sql`: frena las reservas en masa (5 pedidos cada 10 min y 20 por día por conexión), limita las fotos a imágenes de hasta 5 MB y cierra permisos de las tablas privadas.
- Authentication → Sign In / Providers → Email: desactivar **Allow new users to sign up** (las cuentas admin se crean a mano).

## Recordatorios por WhatsApp

- Correr `recordatorios.sql` (después de `envios.sql` y `estado-envio.sql`). Agrega el WhatsApp de la clienta, la fecha de confirmación (desde ahí corren las 3 semanas), el último recordatorio y `pedido_manual` para cargar ventas hechas fuera de la web.
