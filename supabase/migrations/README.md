# Migraciones Supabase — KetoFit Control

Ejecuta los archivos **en orden** en el **SQL Editor** de Supabase
(o con la CLI `supabase db push`):

1. `0001_schema.sql` — extensiones, funciones, tablas e índices.
2. `0002_rls.sql` — Row Level Security y políticas por tabla.
3. `0003_storage.sql` — buckets de Storage y sus políticas.
4. `0004_seed.sql` — datos de sistema (catálogo de ejercicios, alimentos base, logros).

## Con la CLI de Supabase

```bash
supabase link --project-ref <TU_PROJECT_REF>
supabase db push
```

## Manual (Dashboard)

Panel Supabase → **SQL Editor** → **New query** → pega el contenido de cada
archivo (en orden) → **Run**.

## Notas

- Todas las tablas usan `id uuid`, `user_id`, `created_at`, `updated_at`.
- RLS está activo: cada usuario sólo ve y modifica sus propias filas.
- `food_items` y `exercise_catalog` con `user_id IS NULL` son "de sistema"
  (visibles para todos, editables sólo por administración).
- Los datos por usuario (perfil, rutina, comidas, línea de tiempo, compras,
  notificaciones y metas) se generan automáticamente en el **onboarding** y de
  forma perezosa por cada jornada (ver `src/lib/seed`).
