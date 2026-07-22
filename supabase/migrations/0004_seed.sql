-- ============================================================================
--  KetoFit Control — Datos seed globales (de sistema)
--  Migración 0004: catálogo de ejercicios, alimentos base y definición de
--  logros. Estas filas usan user_id NULL (visibles para todos) o son catálogo
--  global (achievements). Los datos POR USUARIO (perfil, rutina, comidas,
--  timeline) se generan en el onboarding de la app (ver src/lib/seed).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- exercise_catalog (máquinas y cardio del plan)
-- ---------------------------------------------------------------------------
insert into public.exercise_catalog
  (user_id, nombre, categoria, musculos, descripcion, objetivo_plan, activo)
values
  (null, 'Caminadora inclinada', 'cardio', 'Cardio / piernas',
   'Caminata en cinta con inclinación para quemar grasa manteniendo bajo impacto.',
   'Quemar grasa con cardio de bajo impacto. La caminata inclinada es un ejercicio principal válido.', true),
  (null, 'Elíptica', 'cardio', 'Cardio / cuerpo completo',
   'Cardio de bajo impacto para articulaciones.',
   'Cardio complementario para aumentar el gasto calórico.', true),
  (null, 'Press de pecho en máquina', 'maquina', 'Pectoral, tríceps',
   'Empuje horizontal guiado por máquina, seguro para principiantes.',
   'Conservar masa muscular durante la pérdida de peso.', true),
  (null, 'Jalón al pecho', 'maquina', 'Dorsal, bíceps',
   'Tracción vertical guiada.',
   'Conservar masa muscular durante la pérdida de peso.', true),
  (null, 'Remo sentado', 'maquina', 'Espalda media, bíceps',
   'Tracción horizontal guiada.',
   'Conservar masa muscular durante la pérdida de peso.', true),
  (null, 'Press de hombros en máquina', 'maquina', 'Deltoides',
   'Empuje vertical guiado.',
   'Conservar masa muscular durante la pérdida de peso.', true),
  (null, 'Prensa de piernas', 'maquina', 'Cuádriceps, glúteo',
   'Empuje de piernas guiado.',
   'Conservar masa muscular de tren inferior.', true),
  (null, 'Curl femoral', 'maquina', 'Isquiotibiales',
   'Flexión de rodilla guiada.',
   'Conservar masa muscular de tren inferior.', true),
  (null, 'Máquina abdominal', 'maquina', 'Abdomen',
   'Flexión de tronco guiada.',
   'Fortalecer el core durante la pérdida de peso.', true)
on conflict do nothing;

-- Detalle guía para las máquinas (instrucciones paso a paso)
update public.exercise_catalog set
  posicion_inicial = 'Ajusta el asiento para que las manijas queden a la altura del pecho.',
  ajuste_asiento = 'Espalda apoyada, pies firmes en el suelo.',
  movimiento = 'Empuja de forma controlada hasta casi extender los brazos, sin bloquear los codos.',
  respiracion = 'Exhala al empujar, inhala al volver.',
  errores_comunes = 'Bloquear codos, arquear la espalda, bajar demasiado rápido.',
  advertencias = 'No uses press banca libre. Prioriza técnica sobre peso.',
  instrucciones = '1) Ajusta asiento. 2) Agarra las manijas. 3) Empuja controlado. 4) Vuelve lento.'
where nombre = 'Press de pecho en máquina' and user_id is null;

-- ---------------------------------------------------------------------------
-- food_items (alimentos base del plan keto, por 100 g salvo indicado)
--   valores nutricionales aproximados de referencia.
-- ---------------------------------------------------------------------------
insert into public.food_items
  (user_id, nombre, porcion_gramos, porcion_desc, calorias, proteina, grasa, carbohidratos, fibra, categoria, personalizado)
values
  (null, 'Huevo (unidad)', 50, '1 huevo (50 g)', 72, 6.3, 4.8, 0.4, 0, 'proteina', false),
  (null, 'Pechuga de pollo', 100, '100 g', 165, 31, 3.6, 0, 0, 'proteina', false),
  (null, 'Tuto de pollo (pierna)', 100, '100 g', 177, 24, 8.5, 0, 0, 'proteina', false),
  (null, 'Carne molida', 100, '100 g', 250, 26, 15, 0, 0, 'proteina', false),
  (null, 'Jurel en lata', 120, '1 lata (120 g)', 190, 22, 11, 0, 0, 'proteina', false),
  (null, 'Palta', 100, '100 g', 160, 2, 14.7, 8.5, 6.7, 'grasa', false),
  (null, 'Pepino', 100, '100 g', 15, 0.7, 0.1, 3.6, 0.5, 'verdura', false),
  (null, 'Repollo', 100, '100 g', 25, 1.3, 0.1, 5.8, 2.5, 'verdura', false),
  (null, 'Lechuga', 100, '100 g', 15, 1.4, 0.2, 2.9, 1.3, 'verdura', false),
  (null, 'Aceite de oliva', 15, '1 cda (15 ml)', 119, 0, 13.5, 0, 0, 'grasa', false),
  (null, 'Queso', 30, '30 g', 113, 7, 9, 0.9, 0, 'grasa', false),
  (null, 'Frutos secos (mix)', 30, '30 g', 180, 5, 16, 6, 3, 'grasa', false),
  (null, 'Café solo', 200, '1 taza', 2, 0.3, 0, 0, 0, 'bebida', false),
  (null, 'Té', 200, '1 taza', 2, 0, 0, 0.4, 0, 'bebida', false),
  (null, 'Agua', 250, '1 vaso', 0, 0, 0, 0, 0, 'bebida', false),
  (null, 'Bebida sin azúcar', 350, '1 lata', 1, 0, 0, 0, 0, 'bebida', false)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- achievements (definición global de logros)
-- ---------------------------------------------------------------------------
insert into public.achievements (slug, nombre, descripcion, icono, categoria, criterio, valor_requerido, orden)
values
  ('primer_dia', 'Primer día', 'Registraste tu primer día.', 'Flag', 'inicio', 'dias_registrados', 1, 1),
  ('primera_semana', 'Primera semana', 'Completaste una semana registrando.', 'CalendarCheck', 'inicio', 'dias_registrados', 7, 2),
  ('cinco_entrenos', '5 entrenamientos', 'Completaste 5 entrenamientos.', 'Dumbbell', 'ejercicio', 'entrenamientos', 5, 3),
  ('diez_entrenos', '10 entrenamientos', 'Completaste 10 entrenamientos.', 'Dumbbell', 'ejercicio', 'entrenamientos', 10, 4),
  ('un_kilo', 'Primer kilo', 'Perdiste tu primer kilogramo.', 'TrendingDown', 'peso', 'peso_perdido', 1, 5),
  ('tres_kilos', '3 kg perdidos', 'Perdiste 3 kg.', 'TrendingDown', 'peso', 'peso_perdido', 3, 6),
  ('cinco_kilos', '5 kg perdidos', 'Perdiste 5 kg.', 'TrendingDown', 'peso', 'peso_perdido', 5, 7),
  ('diez_kilos', '10 kg perdidos', 'Perdiste 10 kg.', 'TrendingDown', 'peso', 'peso_perdido', 10, 8),
  ('quince_kilos', '15 kg perdidos', 'Perdiste 15 kg.', 'TrendingDown', 'peso', 'peso_perdido', 15, 9),
  ('siete_dias_kcal', '7 días bajo 1.800', '7 días bajo el límite calórico.', 'Gauge', 'alimentacion', 'dias_bajo_limite', 7, 10),
  ('siete_dias_keto', '7 días keto', '7 días dentro del rango keto.', 'Leaf', 'alimentacion', 'dias_keto', 7, 11),
  ('semana_pasos', 'Semana de 10.000', '7 días con 10.000 pasos.', 'Footprints', 'pasos', 'dias_pasos_meta', 7, 12),
  ('cincuenta_km', '50 km caminados', 'Acumulaste 50 km.', 'Map', 'pasos', 'km_totales', 50, 13),
  ('diez_horas_cardio', '10 horas de cardio', 'Acumulaste 10 horas de cardio.', 'HeartPulse', 'ejercicio', 'horas_cardio', 10, 14),
  ('mes_constancia', 'Un mes de constancia', '30 días registrando.', 'Award', 'inicio', 'dias_registrados', 30, 15),
  ('siete_ayunos', '7 ayunos', 'Completaste 7 ayunos.', 'Timer', 'ayuno', 'ayunos', 7, 16),
  ('treinta_ayunos', '30 ayunos', 'Completaste 30 ayunos.', 'Timer', 'ayuno', 'ayunos', 30, 17),
  ('cintura_5cm', 'Cintura -5 cm', 'Redujiste 5 cm de cintura.', 'Ruler', 'medidas', 'cintura_reducida', 5, 18),
  ('cumplimiento_90', 'Cumplimiento 90%', 'Semana con más de 90% de cumplimiento.', 'Target', 'inicio', 'cumplimiento_semanal', 90, 19)
on conflict (slug) do nothing;
