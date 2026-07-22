-- ============================================================================
--  KetoFit Control — Esquema de base de datos
--  Migración 0001: extensiones, funciones auxiliares, tablas e índices.
--
--  Convención de "día lógico" (jornada de turno nocturno):
--  La columna `fecha` representa la FECHA EN QUE COMENZÓ LA JORNADA
--  (el momento en que el usuario despertó, ~17:30). Así, la comida de las
--  02:30 del día siguiente pertenece a la misma `fecha` que el despertar
--  previo. La lógica de asignación vive en la app (src/lib/date/turno.ts).
-- ============================================================================

create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Función: mantener updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Helper para adjuntar el trigger de updated_at
create or replace function public.attach_updated_at(tbl regclass)
returns void
language plpgsql
as $$
begin
  execute format(
    'drop trigger if exists set_updated_at on %s;
     create trigger set_updated_at before update on %s
     for each row execute function public.set_updated_at();', tbl, tbl);
end;
$$;

-- ===========================================================================
-- profiles
-- ===========================================================================
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  nombre text,
  app_nombre text default 'KetoFit Control',
  fecha_nacimiento date,
  edad integer,
  sexo_biologico text check (sexo_biologico in ('masculino','femenino')),
  peso_inicial numeric(6,2) default 85,
  altura_cm numeric(5,1) default 165,
  objetivo_peso numeric(6,2),
  zona_horaria text default 'America/Santiago',
  turno_inicio time default '22:00',
  turno_fin time default '08:00',
  hora_dormir time default '10:00',
  hora_despertar time default '17:30',
  limite_calorias integer default 1800,
  limite_carbohidratos_netos integer default 30,
  meta_proteina_min integer default 130,
  meta_proteina_max integer default 150,
  meta_pasos integer default 10000,
  meta_agua_ml integer default 2500,
  frecuencia_cardiaca_min integer default 115,
  frecuencia_cardiaca_max integer default 140,
  factor_actividad numeric(3,2) default 1.45,
  metodo_calorias text default 'modo3' check (metodo_calorias in ('modo1','modo2','modo3')),
  modo_mantenimiento boolean default false,
  onboarding_completo boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_profiles_user on public.profiles(user_id);
select public.attach_updated_at('public.profiles');

-- ===========================================================================
-- daily_logs  (resumen por día lógico)
-- ===========================================================================
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  calorias_consumidas numeric(7,1) default 0,
  calorias_activas numeric(7,1),
  calorias_totales numeric(7,1),
  metabolismo_basal numeric(7,1),
  deficit numeric(7,1),
  pasos integer default 0,
  agua_ml integer default 0,
  carbohidratos_netos numeric(6,1) default 0,
  proteina numeric(6,1) default 0,
  cumplimiento numeric(5,2) default 0,
  metodo_calorias text,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, fecha)
);
create index if not exists idx_daily_logs_user_fecha on public.daily_logs(user_id, fecha desc);
select public.attach_updated_at('public.daily_logs');

-- ===========================================================================
-- food_items  (catálogo de alimentos; user_id NULL = alimento del sistema)
-- ===========================================================================
create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  nombre text not null,
  marca text,
  porcion_gramos numeric(7,1) default 100,
  porcion_desc text default '100 g',
  calorias numeric(7,1) default 0,
  proteina numeric(6,1) default 0,
  grasa numeric(6,1) default 0,
  carbohidratos numeric(6,1) default 0,
  fibra numeric(6,1) default 0,
  carbohidratos_netos numeric(6,1) generated always as (greatest(carbohidratos - fibra, 0)) stored,
  categoria text,
  favorito boolean default false,
  personalizado boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_food_items_user on public.food_items(user_id);
create index if not exists idx_food_items_categoria on public.food_items(categoria);
select public.attach_updated_at('public.food_items');

-- ===========================================================================
-- meals  (comidas planificadas / registradas por día)
-- ===========================================================================
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  tipo text not null default 'principal'
    check (tipo in ('primera','principal','turno','extra')),
  nombre text,
  hora_planificada time,
  hora_real time,
  estado text default 'pendiente'
    check (estado in ('pendiente','consumida','omitida')),
  calorias numeric(7,1) default 0,
  proteina numeric(6,1) default 0,
  grasa numeric(6,1) default 0,
  carbohidratos numeric(6,1) default 0,
  fibra numeric(6,1) default 0,
  carbohidratos_netos numeric(6,1) default 0,
  foto_path text,
  favorito boolean default false,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_meals_user_fecha on public.meals(user_id, fecha desc);
select public.attach_updated_at('public.meals');

-- ===========================================================================
-- meal_entries  (ingredientes de cada comida)
-- ===========================================================================
create table if not exists public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_id uuid not null references public.meals(id) on delete cascade,
  food_item_id uuid references public.food_items(id) on delete set null,
  nombre_snapshot text,
  cantidad numeric(7,1) default 1,
  unidad text default 'g',
  calorias_calculadas numeric(7,1) default 0,
  proteina_calculada numeric(6,1) default 0,
  grasa_calculada numeric(6,1) default 0,
  carbohidratos_calculados numeric(6,1) default 0,
  fibra_calculada numeric(6,1) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_meal_entries_meal on public.meal_entries(meal_id);
create index if not exists idx_meal_entries_user on public.meal_entries(user_id);
select public.attach_updated_at('public.meal_entries');

-- ===========================================================================
-- beverage_logs  (agua, café, té, bebidas sin azúcar)
-- ===========================================================================
create table if not exists public.beverage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  tipo text not null default 'agua'
    check (tipo in ('agua','cafe','te','bebida_sin_azucar','otro')),
  cantidad_ml integer default 0,
  calorias numeric(6,1) default 0,
  endulzante boolean default false,
  hora time,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_beverage_user_fecha on public.beverage_logs(user_id, fecha desc);
select public.attach_updated_at('public.beverage_logs');

-- ===========================================================================
-- fasting_sessions  (ayuno)
-- ===========================================================================
create table if not exists public.fasting_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  fecha_inicio timestamptz,
  fecha_fin timestamptz,
  duracion_planificada_min integer default 870, -- 14h30
  duracion_real_min integer,
  estado text default 'activo'
    check (estado in ('activo','completado','cancelado')),
  interrupcion boolean default false,
  motivo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_fasting_user_fecha on public.fasting_sessions(user_id, fecha desc);
select public.attach_updated_at('public.fasting_sessions');

-- ===========================================================================
-- exercise_catalog  (catálogo de máquinas/ejercicios; user_id NULL = sistema)
-- ===========================================================================
create table if not exists public.exercise_catalog (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  nombre text not null,
  categoria text, -- cardio | maquina
  musculos text,
  descripcion text,
  instrucciones text,
  posicion_inicial text,
  ajuste_asiento text,
  movimiento text,
  respiracion text,
  errores_comunes text,
  advertencias text,
  objetivo_plan text,
  imagen_url text,
  imagen_path text,
  video_url text,
  activo boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_exercise_catalog_user on public.exercise_catalog(user_id);
select public.attach_updated_at('public.exercise_catalog');

-- ===========================================================================
-- workouts  (entrenamiento por día)
-- ===========================================================================
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  tipo text, -- ej: "Cardio y tren superior"
  hora_inicio time,
  hora_fin time,
  estado text default 'pendiente'
    check (estado in ('pendiente','completado','cancelado')),
  cancelado boolean default false,
  motivo_cancelacion text,
  reprogramado_para date,
  calorias_reloj numeric(6,1),
  frecuencia_promedio integer,
  frecuencia_maxima integer,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_workouts_user_fecha on public.workouts(user_id, fecha desc);
select public.attach_updated_at('public.workouts');

-- ===========================================================================
-- workout_exercises  (ejercicios realizados dentro de un workout)
-- ===========================================================================
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_id uuid references public.exercise_catalog(id) on delete set null,
  nombre_snapshot text,
  orden integer default 0,
  series_planificadas integer,
  series_realizadas integer,
  repeticiones_planificadas text,
  repeticiones_realizadas text,
  peso_kg numeric(6,1),
  duracion_min numeric(6,1),
  velocidad numeric(5,1),
  inclinacion numeric(5,1),
  distancia numeric(6,2),
  calorias numeric(6,1),
  calorias_reloj numeric(6,1),
  frecuencia_promedio integer,
  frecuencia_maxima integer,
  esfuerzo integer check (esfuerzo between 1 and 10),
  dolor text,
  tecnica_ok boolean,
  foto_path text,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_workout_ex_workout on public.workout_exercises(workout_id);
create index if not exists idx_workout_ex_user on public.workout_exercises(user_id);
select public.attach_updated_at('public.workout_exercises');

-- ===========================================================================
-- step_logs  (pasos)
-- ===========================================================================
create table if not exists public.step_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  pasos integer default 0,
  fuente text default 'manual' check (fuente in ('manual','reloj','telefono')),
  distancia numeric(6,2),
  calorias_activas numeric(6,1),
  hora_registro timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, fecha)
);
create index if not exists idx_step_logs_user_fecha on public.step_logs(user_id, fecha desc);
select public.attach_updated_at('public.step_logs');

-- ===========================================================================
-- body_measurements  (mediciones corporales)
-- ===========================================================================
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  peso numeric(6,2),
  cintura numeric(5,1),
  abdomen numeric(5,1),
  pecho numeric(5,1),
  cuello numeric(5,1),
  brazo numeric(5,1),
  cadera numeric(5,1),
  muslo numeric(5,1),
  grasa_corporal numeric(4,1),
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_body_user_fecha on public.body_measurements(user_id, fecha desc);
select public.attach_updated_at('public.body_measurements');

-- ===========================================================================
-- progress_photos  (fotos de progreso; privadas en Storage)
-- ===========================================================================
create table if not exists public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  tipo text default 'frontal' check (tipo in ('frontal','lateral','posterior')),
  storage_path text not null,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_progress_photos_user on public.progress_photos(user_id, fecha desc);
select public.attach_updated_at('public.progress_photos');

-- ===========================================================================
-- ketone_logs  (registro de cetonas)
-- ===========================================================================
create table if not exists public.ketone_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  hora time,
  tipo text default 'sangre' check (tipo in ('sangre','orina')),
  valor numeric(4,2),
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_ketone_user_fecha on public.ketone_logs(user_id, fecha desc);
select public.attach_updated_at('public.ketone_logs');

-- ===========================================================================
-- goals  (metas)
-- ===========================================================================
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  tipo text, -- peso | cintura | pasos | entrenamientos | cardio | deficit | keto | ayuno
  valor_inicial numeric(8,2),
  valor_objetivo numeric(8,2),
  unidad text,
  fecha_inicio date default current_date,
  fecha_fin date,
  estado text default 'activa' check (estado in ('activa','completada','pausada','fallida')),
  progreso numeric(5,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_goals_user on public.goals(user_id);
select public.attach_updated_at('public.goals');

-- ===========================================================================
-- achievements  (definición global de logros; sin user_id)
-- ===========================================================================
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nombre text not null,
  descripcion text,
  icono text,
  categoria text,
  criterio text,      -- tipo de métrica: peso_perdido | entrenamientos | pasos | ...
  valor_requerido numeric(8,2),
  orden integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select public.attach_updated_at('public.achievements');

-- ===========================================================================
-- user_achievements  (logros desbloqueados por usuario)
-- ===========================================================================
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  fecha_obtenida timestamptz,
  progreso numeric(5,2) default 0,
  desbloqueado boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);
create index if not exists idx_user_achievements_user on public.user_achievements(user_id);
select public.attach_updated_at('public.user_achievements');

-- ===========================================================================
-- shopping_items  (lista de compras)
-- ===========================================================================
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  cantidad numeric(7,2) default 1,
  unidad text default 'un',
  formato text,
  comprado boolean default false,
  en_stock boolean default false,
  precio numeric(9,1),
  precio_por_kg numeric(9,1),
  precio_por_unidad numeric(9,1),
  oferta boolean default false,
  tienda text default 'Lider Express',
  marca text,
  sucursal text,
  fecha_precio date,
  categoria text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_shopping_user on public.shopping_items(user_id);
select public.attach_updated_at('public.shopping_items');

-- ===========================================================================
-- daily_timeline  (línea de tiempo de la jornada)
-- ===========================================================================
create table if not exists public.daily_timeline (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fecha date not null,
  titulo text not null,
  descripcion text,
  hora_planificada time,
  hora_real time,
  tipo text, -- despertar | comida | gimnasio | ducha | turno | ayuno | sueno | otro
  estado text default 'pendiente'
    check (estado in ('pendiente','completado','omitido')),
  orden integer default 0,
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_timeline_user_fecha on public.daily_timeline(user_id, fecha, orden);
select public.attach_updated_at('public.daily_timeline');

-- ===========================================================================
-- notification_settings  (configuración de recordatorios)
-- ===========================================================================
create table if not exists public.notification_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  clave text not null, -- despertar | primera_comida | gimnasio | ...
  etiqueta text,
  hora time,
  activo boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, clave)
);
create index if not exists idx_notif_user on public.notification_settings(user_id);
select public.attach_updated_at('public.notification_settings');
