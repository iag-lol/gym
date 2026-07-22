-- ============================================================================
--  KetoFit Control — Row Level Security
--  Migración 0002: activa RLS y define políticas por tabla.
--  Regla general: cada usuario sólo lee/escribe filas donde user_id = auth.uid().
--  Excepciones: food_items y exercise_catalog permiten filas "de sistema"
--  (user_id IS NULL) legibles por cualquier usuario autenticado.
--  achievements es catálogo global de sólo lectura.
-- ============================================================================

-- Helper macro (manual): patrón estándar user-owned.
-- Se repite explícitamente por claridad y para que sea auditable.

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
drop policy if exists "profiles_select" on public.profiles;
drop policy if exists "profiles_insert" on public.profiles;
drop policy if exists "profiles_update" on public.profiles;
drop policy if exists "profiles_delete" on public.profiles;
create policy "profiles_select" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles_delete" on public.profiles for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Tablas user-owned estándar (mismo patrón)
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
  owned_tables text[] := array[
    'daily_logs','meals','meal_entries','beverage_logs','fasting_sessions',
    'workouts','workout_exercises','step_logs','body_measurements',
    'progress_photos','ketone_logs','goals','user_achievements',
    'shopping_items','daily_timeline','notification_settings'
  ];
begin
  foreach t in array owned_tables loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "%s_select" on public.%I;', t, t);
    execute format('drop policy if exists "%s_insert" on public.%I;', t, t);
    execute format('drop policy if exists "%s_update" on public.%I;', t, t);
    execute format('drop policy if exists "%s_delete" on public.%I;', t, t);
    execute format('create policy "%s_select" on public.%I for select using (auth.uid() = user_id);', t, t);
    execute format('create policy "%s_insert" on public.%I for insert with check (auth.uid() = user_id);', t, t);
    execute format('create policy "%s_update" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id);', t, t);
    execute format('create policy "%s_delete" on public.%I for delete using (auth.uid() = user_id);', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- food_items  (sistema + propios)
-- ---------------------------------------------------------------------------
alter table public.food_items enable row level security;
drop policy if exists "food_items_select" on public.food_items;
drop policy if exists "food_items_insert" on public.food_items;
drop policy if exists "food_items_update" on public.food_items;
drop policy if exists "food_items_delete" on public.food_items;
create policy "food_items_select" on public.food_items for select
  using (user_id is null or auth.uid() = user_id);
create policy "food_items_insert" on public.food_items for insert
  with check (auth.uid() = user_id);
create policy "food_items_update" on public.food_items for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "food_items_delete" on public.food_items for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- exercise_catalog  (sistema + propios)
-- ---------------------------------------------------------------------------
alter table public.exercise_catalog enable row level security;
drop policy if exists "exercise_catalog_select" on public.exercise_catalog;
drop policy if exists "exercise_catalog_insert" on public.exercise_catalog;
drop policy if exists "exercise_catalog_update" on public.exercise_catalog;
drop policy if exists "exercise_catalog_delete" on public.exercise_catalog;
create policy "exercise_catalog_select" on public.exercise_catalog for select
  using (user_id is null or auth.uid() = user_id);
create policy "exercise_catalog_insert" on public.exercise_catalog for insert
  with check (auth.uid() = user_id);
create policy "exercise_catalog_update" on public.exercise_catalog for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "exercise_catalog_delete" on public.exercise_catalog for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- achievements  (catálogo global de sólo lectura para autenticados)
-- ---------------------------------------------------------------------------
alter table public.achievements enable row level security;
drop policy if exists "achievements_select" on public.achievements;
create policy "achievements_select" on public.achievements for select
  using (auth.role() = 'authenticated');
