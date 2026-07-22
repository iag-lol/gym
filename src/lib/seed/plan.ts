/**
 * Plantillas del plan inicial: línea de tiempo, comidas y rutina.
 * Se usan tanto en el onboarding (para sembrar datos por usuario) como para
 * reconstruir la jornada de cada día lógico.
 */

export interface TimelineTemplate {
  titulo: string;
  descripcion: string;
  hora: string;
  tipo: string;
  orden: number;
}

/** Línea de tiempo diaria adaptada al turno nocturno. */
export const TIMELINE_TEMPLATE: TimelineTemplate[] = [
  { titulo: 'Despertar', descripcion: 'Inicio de la jornada', hora: '17:30', tipo: 'despertar', orden: 1 },
  { titulo: 'Primera comida', descripcion: 'Desayuno / primera comida', hora: '17:45', tipo: 'comida', orden: 2 },
  { titulo: 'Inicio del gimnasio', descripcion: 'Cardio + máquinas', hora: '19:30', tipo: 'gimnasio', orden: 3 },
  { titulo: 'Término del gimnasio', descripcion: 'Fin del entrenamiento', hora: '21:00', tipo: 'gimnasio', orden: 4 },
  { titulo: 'Ducha y traslado', descripcion: 'Preparación para el turno', hora: '21:00', tipo: 'ducha', orden: 5 },
  { titulo: 'Inicio del turno', descripcion: 'Entrada al trabajo', hora: '22:00', tipo: 'turno', orden: 6 },
  { titulo: 'Comida principal', descripcion: 'Almuerzo / comida principal', hora: '22:30', tipo: 'comida', orden: 7 },
  { titulo: 'Comida durante el turno', descripcion: 'Última comida', hora: '02:30', tipo: 'comida', orden: 8 },
  { titulo: 'Inicio del ayuno', descripcion: 'Comienza el ayuno', hora: '03:00', tipo: 'ayuno', orden: 9 },
  { titulo: 'Fin del turno', descripcion: 'Salida del trabajo', hora: '08:00', tipo: 'turno', orden: 10 },
  { titulo: 'Llegada a casa y sueño', descripcion: 'Descanso', hora: '10:00', tipo: 'sueno', orden: 11 },
  { titulo: 'Fin del ayuno', descripcion: 'Se rompe el ayuno', hora: '17:30', tipo: 'ayuno', orden: 12 },
];

export interface MealTemplate {
  tipo: 'primera' | 'principal' | 'turno';
  nombre: string;
  hora: string;
  pasos: string[];
  ingredientes: { nombre: string; nota?: string }[];
}

export const MEAL_TEMPLATES: MealTemplate[] = [
  {
    tipo: 'primera',
    nombre: 'Primera comida',
    hora: '17:45',
    pasos: [
      'Calienta sartén antiadherente con ~½ cucharadita de aceite de oliva.',
      'Agrega los huevos y una pequeña cantidad de agua.',
      'Tapa la sartén para que se cocinen casi al vapor (no huevo duro, evita acidez).',
      'Acompaña con pollo, media palta y pepino.',
    ],
    ingredientes: [
      { nombre: 'Huevo (unidad)', nota: '3 unidades' },
      { nombre: 'Pechuga de pollo', nota: '100–120 g' },
      { nombre: 'Palta', nota: 'media' },
      { nombre: 'Pepino' },
      { nombre: 'Café solo' },
    ],
  },
  {
    tipo: 'principal',
    nombre: 'Comida principal — Opción pollo',
    hora: '22:30',
    pasos: [
      'Cocina 200–250 g de pollo a la plancha.',
      'Prepara ensalada grande de pepino con repollo o lechuga.',
      'Agrega media palta o 1 cda medida de aceite de oliva.',
      'Aliña con sal, limón, vinagre, ajo, pimienta o merkén.',
    ],
    ingredientes: [
      { nombre: 'Pechuga de pollo', nota: '200–250 g' },
      { nombre: 'Pepino' },
      { nombre: 'Repollo' },
      { nombre: 'Palta', nota: 'media' },
      { nombre: 'Aceite de oliva', nota: '1 cda' },
    ],
  },
  {
    tipo: 'turno',
    nombre: 'Comida durante el turno — Opción 1',
    hora: '02:30',
    pasos: [
      'Prepara 2 huevos en sartén (no duros).',
      'Abre la lata de jurel.',
      'Acompaña con pepino y ¼–½ palta.',
    ],
    ingredientes: [
      { nombre: 'Jurel en lata', nota: '1 lata' },
      { nombre: 'Huevo (unidad)', nota: '2 unidades' },
      { nombre: 'Pepino' },
      { nombre: 'Palta', nota: '¼–½' },
    ],
  },
];

export interface RoutineExercise {
  nombre: string;
  series?: number;
  reps?: string;
  duracionMin?: number;
  inclinacion?: string;
}

export interface RoutineDay {
  weekday: number; // 1=lunes .. 0=domingo
  tipo: string;
  descanso?: boolean;
  ejercicios: RoutineExercise[];
}

export const ROUTINE: RoutineDay[] = [
  {
    weekday: 1,
    tipo: 'Cardio y tren superior',
    ejercicios: [
      { nombre: 'Caminadora inclinada', duracionMin: 30, inclinacion: '10–16%' },
      { nombre: 'Elíptica', duracionMin: 15 },
      { nombre: 'Press de pecho en máquina', series: 2, reps: '12–15' },
      { nombre: 'Jalón al pecho', series: 2, reps: '12–15' },
      { nombre: 'Remo sentado', series: 2, reps: '12–15' },
    ],
  },
  {
    weekday: 2,
    tipo: 'Cardio y piernas',
    ejercicios: [
      { nombre: 'Caminadora inclinada', duracionMin: 35, inclinacion: '10–16%' },
      { nombre: 'Elíptica', duracionMin: 15 },
      { nombre: 'Prensa de piernas', series: 2, reps: '12–15' },
      { nombre: 'Curl femoral', series: 2, reps: '12–15' },
      { nombre: 'Máquina abdominal', series: 2, reps: '15' },
    ],
  },
  {
    weekday: 3,
    tipo: 'Cardio principal',
    ejercicios: [
      { nombre: 'Caminadora inclinada', duracionMin: 35, inclinacion: '10–16%' },
      { nombre: 'Elíptica', duracionMin: 20 },
      { nombre: 'Press de pecho en máquina', series: 2, reps: '12–15' },
      { nombre: 'Jalón al pecho', series: 2, reps: '12–15' },
    ],
  },
  {
    weekday: 4,
    tipo: 'Cardio y cuerpo completo ligero',
    ejercicios: [
      { nombre: 'Caminadora inclinada', duracionMin: 30, inclinacion: '10–16%' },
      { nombre: 'Elíptica', duracionMin: 20 },
      { nombre: 'Prensa de piernas', series: 2, reps: '12–15' },
      { nombre: 'Remo sentado', series: 2, reps: '12–15' },
      { nombre: 'Press de hombros en máquina', series: 2, reps: '12–15' },
    ],
  },
  {
    weekday: 5,
    tipo: 'Cardio y cierre semanal',
    ejercicios: [
      { nombre: 'Caminadora inclinada', duracionMin: 35, inclinacion: '10–16%' },
      { nombre: 'Elíptica', duracionMin: 18 },
      { nombre: 'Press de pecho en máquina', series: 2, reps: '12–15' },
      { nombre: 'Jalón al pecho', series: 2, reps: '12–15' },
      { nombre: 'Prensa de piernas', series: 2, reps: '12–15' },
      { nombre: 'Máquina abdominal', series: 2, reps: '15' },
    ],
  },
  { weekday: 6, tipo: 'Descanso', descanso: true, ejercicios: [] },
  { weekday: 0, tipo: 'Descanso obligatorio', descanso: true, ejercicios: [] },
];

export const NOTIFICATION_DEFAULTS = [
  { clave: 'despertar', etiqueta: 'Hora de despertar', hora: '17:30' },
  { clave: 'primera_comida', etiqueta: 'Primera comida', hora: '17:45' },
  { clave: 'gimnasio', etiqueta: 'Inicio del gimnasio', hora: '19:30' },
  { clave: 'comida_principal', etiqueta: 'Comida de las 22:30', hora: '22:30' },
  { clave: 'comida_turno', etiqueta: 'Comida de las 02:30', hora: '02:30' },
  { clave: 'inicio_ayuno', etiqueta: 'Inicio del ayuno', hora: '03:00' },
  { clave: 'fin_ayuno', etiqueta: 'Fin del ayuno', hora: '17:30' },
  { clave: 'registro_peso', etiqueta: 'Registro de peso', hora: '17:35' },
  { clave: 'meta_agua', etiqueta: 'Meta de agua', hora: '01:00' },
];

export const SHOPPING_DEFAULTS = [
  { nombre: 'Huevos', categoria: 'proteina', unidad: 'docena' },
  { nombre: 'Pechuga de pollo', categoria: 'proteina', unidad: 'kg' },
  { nombre: 'Tutos de pollo', categoria: 'proteina', unidad: 'kg' },
  { nombre: 'Carne molida', categoria: 'proteina', unidad: 'kg' },
  { nombre: 'Jurel en lata', categoria: 'proteina', unidad: 'un' },
  { nombre: 'Pepino', categoria: 'verdura', unidad: 'un' },
  { nombre: 'Palta', categoria: 'grasa', unidad: 'un' },
  { nombre: 'Repollo', categoria: 'verdura', unidad: 'un' },
  { nombre: 'Lechuga', categoria: 'verdura', unidad: 'un' },
  { nombre: 'Aceite de oliva', categoria: 'grasa', unidad: 'un' },
  { nombre: 'Café', categoria: 'bebida', unidad: 'un' },
  { nombre: 'Té', categoria: 'bebida', unidad: 'un' },
  { nombre: 'Limón', categoria: 'condimento', unidad: 'un' },
  { nombre: 'Sal', categoria: 'condimento', unidad: 'un' },
  { nombre: 'Especias (merkén, pimienta)', categoria: 'condimento', unidad: 'un' },
];
