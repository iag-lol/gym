// Tipos de la base de datos (escritos a mano, alineados con supabase/migrations).
// Puedes regenerarlos con: supabase gen types typescript --project-id <id> > este archivo
// Se mantiene simple y práctico para el uso de la app.

export type UUID = string;

export interface Profile {
  id: UUID;
  user_id: UUID;
  nombre: string | null;
  app_nombre: string | null;
  fecha_nacimiento: string | null;
  edad: number | null;
  sexo_biologico: 'masculino' | 'femenino' | null;
  peso_inicial: number | null;
  altura_cm: number | null;
  objetivo_peso: number | null;
  zona_horaria: string | null;
  turno_inicio: string | null;
  turno_fin: string | null;
  hora_dormir: string | null;
  hora_despertar: string | null;
  limite_calorias: number | null;
  limite_carbohidratos_netos: number | null;
  meta_proteina_min: number | null;
  meta_proteina_max: number | null;
  meta_pasos: number | null;
  meta_agua_ml: number | null;
  frecuencia_cardiaca_min: number | null;
  frecuencia_cardiaca_max: number | null;
  factor_actividad: number | null;
  metodo_calorias: 'modo1' | 'modo2' | 'modo3' | null;
  modo_mantenimiento: boolean | null;
  onboarding_completo: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface DailyLog {
  id: UUID;
  user_id: UUID;
  fecha: string;
  calorias_consumidas: number | null;
  calorias_activas: number | null;
  calorias_totales: number | null;
  metabolismo_basal: number | null;
  deficit: number | null;
  pasos: number | null;
  agua_ml: number | null;
  carbohidratos_netos: number | null;
  proteina: number | null;
  cumplimiento: number | null;
  metodo_calorias: string | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface FoodItem {
  id: UUID;
  user_id: UUID | null;
  nombre: string;
  marca: string | null;
  porcion_gramos: number | null;
  porcion_desc: string | null;
  calorias: number | null;
  proteina: number | null;
  grasa: number | null;
  carbohidratos: number | null;
  fibra: number | null;
  carbohidratos_netos: number | null;
  categoria: string | null;
  favorito: boolean | null;
  personalizado: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface Meal {
  id: UUID;
  user_id: UUID;
  fecha: string;
  tipo: 'primera' | 'principal' | 'turno' | 'extra';
  nombre: string | null;
  hora_planificada: string | null;
  hora_real: string | null;
  estado: 'pendiente' | 'consumida' | 'omitida';
  calorias: number | null;
  proteina: number | null;
  grasa: number | null;
  carbohidratos: number | null;
  fibra: number | null;
  carbohidratos_netos: number | null;
  foto_path: string | null;
  favorito: boolean | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface MealEntry {
  id: UUID;
  user_id: UUID;
  meal_id: UUID;
  food_item_id: UUID | null;
  nombre_snapshot: string | null;
  cantidad: number | null;
  unidad: string | null;
  calorias_calculadas: number | null;
  proteina_calculada: number | null;
  grasa_calculada: number | null;
  carbohidratos_calculados: number | null;
  fibra_calculada: number | null;
  created_at: string;
  updated_at: string;
}

export interface BeverageLog {
  id: UUID;
  user_id: UUID;
  fecha: string;
  tipo: 'agua' | 'cafe' | 'te' | 'bebida_sin_azucar' | 'otro';
  cantidad_ml: number | null;
  calorias: number | null;
  endulzante: boolean | null;
  hora: string | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface FastingSession {
  id: UUID;
  user_id: UUID;
  fecha: string;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  duracion_planificada_min: number | null;
  duracion_real_min: number | null;
  estado: 'activo' | 'completado' | 'cancelado';
  interrupcion: boolean | null;
  motivo: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExerciseCatalog {
  id: UUID;
  user_id: UUID | null;
  nombre: string;
  categoria: string | null;
  musculos: string | null;
  descripcion: string | null;
  instrucciones: string | null;
  posicion_inicial: string | null;
  ajuste_asiento: string | null;
  movimiento: string | null;
  respiracion: string | null;
  errores_comunes: string | null;
  advertencias: string | null;
  objetivo_plan: string | null;
  imagen_url: string | null;
  imagen_path: string | null;
  video_url: string | null;
  activo: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface Workout {
  id: UUID;
  user_id: UUID;
  fecha: string;
  tipo: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  estado: 'pendiente' | 'completado' | 'cancelado';
  cancelado: boolean | null;
  motivo_cancelacion: string | null;
  reprogramado_para: string | null;
  calorias_reloj: number | null;
  frecuencia_promedio: number | null;
  frecuencia_maxima: number | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutExercise {
  id: UUID;
  user_id: UUID;
  workout_id: UUID;
  exercise_id: UUID | null;
  nombre_snapshot: string | null;
  orden: number | null;
  series_planificadas: number | null;
  series_realizadas: number | null;
  repeticiones_planificadas: string | null;
  repeticiones_realizadas: string | null;
  peso_kg: number | null;
  duracion_min: number | null;
  velocidad: number | null;
  inclinacion: number | null;
  distancia: number | null;
  calorias: number | null;
  calorias_reloj: number | null;
  frecuencia_promedio: number | null;
  frecuencia_maxima: number | null;
  esfuerzo: number | null;
  dolor: string | null;
  tecnica_ok: boolean | null;
  foto_path: string | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface StepLog {
  id: UUID;
  user_id: UUID;
  fecha: string;
  pasos: number | null;
  fuente: 'manual' | 'reloj' | 'telefono';
  distancia: number | null;
  calorias_activas: number | null;
  hora_registro: string | null;
  created_at: string;
  updated_at: string;
}

export interface BodyMeasurement {
  id: UUID;
  user_id: UUID;
  fecha: string;
  peso: number | null;
  cintura: number | null;
  abdomen: number | null;
  pecho: number | null;
  cuello: number | null;
  brazo: number | null;
  cadera: number | null;
  muslo: number | null;
  grasa_corporal: number | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProgressPhoto {
  id: UUID;
  user_id: UUID;
  fecha: string;
  tipo: 'frontal' | 'lateral' | 'posterior';
  storage_path: string;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface KetoneLog {
  id: UUID;
  user_id: UUID;
  fecha: string;
  hora: string | null;
  tipo: 'sangre' | 'orina';
  valor: number | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: UUID;
  user_id: UUID;
  nombre: string;
  tipo: string | null;
  valor_inicial: number | null;
  valor_objetivo: number | null;
  unidad: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  estado: 'activa' | 'completada' | 'pausada' | 'fallida';
  progreso: number | null;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: UUID;
  slug: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  categoria: string | null;
  criterio: string | null;
  valor_requerido: number | null;
  orden: number | null;
  created_at: string;
  updated_at: string;
}

export interface UserAchievement {
  id: UUID;
  user_id: UUID;
  achievement_id: UUID;
  fecha_obtenida: string | null;
  progreso: number | null;
  desbloqueado: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface ShoppingItem {
  id: UUID;
  user_id: UUID;
  nombre: string;
  cantidad: number | null;
  unidad: string | null;
  formato: string | null;
  comprado: boolean | null;
  en_stock: boolean | null;
  precio: number | null;
  precio_por_kg: number | null;
  precio_por_unidad: number | null;
  oferta: boolean | null;
  tienda: string | null;
  marca: string | null;
  sucursal: string | null;
  fecha_precio: string | null;
  categoria: string | null;
  created_at: string;
  updated_at: string;
}

export interface TimelineItem {
  id: UUID;
  user_id: UUID;
  fecha: string;
  titulo: string;
  descripcion: string | null;
  hora_planificada: string | null;
  hora_real: string | null;
  tipo: string | null;
  estado: 'pendiente' | 'completado' | 'omitido';
  orden: number | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationSetting {
  id: UUID;
  user_id: UUID;
  clave: string;
  etiqueta: string | null;
  hora: string | null;
  activo: boolean | null;
  created_at: string;
  updated_at: string;
}
