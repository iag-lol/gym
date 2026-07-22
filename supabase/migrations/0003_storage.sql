-- ============================================================================
--  KetoFit Control — Supabase Storage
--  Migración 0003: buckets y políticas de acceso.
--
--  Convención de rutas: los objetos privados se guardan bajo una carpeta
--  con el UID del usuario:  {user_id}/archivo.jpg
--  Las políticas comparan auth.uid() contra el primer segmento de la ruta.
--
--  Buckets:
--   - progress-photos : privado (fotos de progreso corporal)
--   - meal-photos     : privado (fotos de comidas)
--   - machine-images  : público de lectura (imágenes de máquinas)
-- ============================================================================

insert into storage.buckets (id, name, public)
values
  ('progress-photos', 'progress-photos', false),
  ('meal-photos', 'meal-photos', false),
  ('machine-images', 'machine-images', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- progress-photos (privado, por usuario)
-- ---------------------------------------------------------------------------
drop policy if exists "progress_photos_read" on storage.objects;
drop policy if exists "progress_photos_insert" on storage.objects;
drop policy if exists "progress_photos_update" on storage.objects;
drop policy if exists "progress_photos_delete" on storage.objects;

create policy "progress_photos_read" on storage.objects for select
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "progress_photos_insert" on storage.objects for insert
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "progress_photos_update" on storage.objects for update
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "progress_photos_delete" on storage.objects for delete
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- meal-photos (privado, por usuario)
-- ---------------------------------------------------------------------------
drop policy if exists "meal_photos_read" on storage.objects;
drop policy if exists "meal_photos_insert" on storage.objects;
drop policy if exists "meal_photos_update" on storage.objects;
drop policy if exists "meal_photos_delete" on storage.objects;

create policy "meal_photos_read" on storage.objects for select
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "meal_photos_insert" on storage.objects for insert
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "meal_photos_update" on storage.objects for update
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "meal_photos_delete" on storage.objects for delete
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- machine-images (lectura pública; escritura sólo autenticados)
-- ---------------------------------------------------------------------------
drop policy if exists "machine_images_read" on storage.objects;
drop policy if exists "machine_images_insert" on storage.objects;
drop policy if exists "machine_images_update" on storage.objects;
drop policy if exists "machine_images_delete" on storage.objects;

create policy "machine_images_read" on storage.objects for select
  using (bucket_id = 'machine-images');
create policy "machine_images_insert" on storage.objects for insert
  with check (bucket_id = 'machine-images' and auth.role() = 'authenticated');
create policy "machine_images_update" on storage.objects for update
  using (bucket_id = 'machine-images' and auth.role() = 'authenticated');
create policy "machine_images_delete" on storage.objects for delete
  using (bucket_id = 'machine-images' and auth.role() = 'authenticated');
