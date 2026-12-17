# La nube del progreso (Supabase)

Para que el progreso sea el mismo en el celular y en la computadora sin cuentas (pedido del usuario, 2026-12-17;
propuesta aprobada, opción A: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1). El código está en
`src/progress/nube.js`; la dirección y la clave pública, en `src/progress/nubeConfig.js`.

## Cómo funciona

- Cada persona tiene un **código secreto de 8 palabras** (`luna-piano-tigre-…`, 64 bits). Es la única llave de su
  progreso: no hay correo ni contraseña.
- En la nube hay **una tabla** (`progreso`: código, datos, actualizado) que **nadie puede leer ni listar** (RLS sin
  políticas) y **dos funciones** que sí se pueden llamar con la clave pública: `leer_progreso(c)` y
  `guardar_progreso(c, d, antes)`. Sin el código no se llega a nada.
- `datos` = el mismo texto de «Tu progreso» (`crearCodigo` de `src/progress/sincronizar.js`: lecciones, retos, oído,
  ritmo, vocabulario, XP y géneros). **Nunca** el cuaderno de letras ni las notas de Gigantes.
- La app baja, **combina** (`importar`) y sube. `guardar_progreso` solo guarda si la nube sigue en la versión que se
  leyó (`antes`); si otro dispositivo guardó en medio devuelve `null` y la app vuelve a leer y combinar.
- El plan gratis de Supabase **pausa un proyecto tras 7 días sin uso**. El flujo `.github/workflows/nube.yml` lo
  despierta cada 3 días con una lectura vacía. Si aun así se pausara: en supabase.com, el proyecto → **Restore**.

## Configurarla (una sola vez, desde el celular)

1. Entra a **supabase.com** → **Start your project** → **Continue with GitHub**.
2. **New project**: nombre `teoria-musical`, una contraseña de base de datos cualquiera (guárdala, no se usa en la
   app), región **East US (North Virginia)** o la más cercana, plan **Free** → **Create new project**. Espera ~2 min.
3. Menú → **SQL Editor** → **New query** → pega TODO el bloque de abajo → **Run**. Debe decir «Success».
4. Menú → **Project Settings** → **API** (o **Data API** y **API Keys**): copia la **Project URL**
   (`https://xxxx.supabase.co`) y la clave **publishable** (o **anon public**). Pásaselas a Claude en el chat: son
   públicas por diseño (van dentro de la app).

```sql
-- Progreso de Teoría Musical: una fila por código secreto.
create table if not exists public.progreso (
  codigo text primary key,
  datos text not null,
  actualizado timestamptz not null default now()
);
alter table public.progreso enable row level security;
revoke all on table public.progreso from anon, authenticated;

-- Leer el progreso de un código (nada si no existe).
create or replace function public.leer_progreso(c text)
returns table (datos text, actualizado text)
language sql stable security definer set search_path = public as $$
  select p.datos, p.actualizado::text from public.progreso p where p.codigo = c;
$$;

-- Guardar: solo si la nube sigue en la versión `antes` (null = el código aún no existe).
-- Devuelve la versión nueva, o null si otro dispositivo guardó en medio.
create or replace function public.guardar_progreso(c text, d text, antes text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare t timestamptz := clock_timestamp();
begin
  if c !~ '^[a-z]+(-[a-z]+){7}$' then raise exception 'codigo no valido'; end if;
  if length(d) > 400000 then raise exception 'demasiado grande'; end if;
  if antes is null then
    insert into public.progreso (codigo, datos, actualizado) values (c, d, t)
      on conflict (codigo) do nothing;
  else
    update public.progreso set datos = d, actualizado = t
      where codigo = c and actualizado::text = antes;
  end if;
  if not found then return null; end if;
  return t::text;
end;
$$;

revoke all on function public.leer_progreso(text) from public;
revoke all on function public.guardar_progreso(text, text, text) from public;
grant execute on function public.leer_progreso(text) to anon, authenticated;
grant execute on function public.guardar_progreso(text, text, text) to anon, authenticated;
```

## Probar

- `docs/pruebas/nube.mjs` (Playwright): levanta la app con `VITE_NUBE_URL` y `VITE_NUBE_CLAVE` de prueba y una nube
  falsa en memoria (`page.route`), y prueba dos dispositivos: sincronizar, conectar con el link, combinar, conflicto,
  sin internet y desconectar.
- Contra la nube real hace falta que la red de la sesión permita el host `xxxx.supabase.co`.
