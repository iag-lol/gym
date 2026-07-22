/**
 * Motor de cálculo metabólico y de déficit calórico.
 * Todas las funciones son puras y transparentes.
 */

export interface BasalInput {
  sexo: 'masculino' | 'femenino';
  pesoKg: number;
  alturaCm: number;
  edad: number;
}

/**
 * Metabolismo basal (BMR) por la ecuación de Mifflin-St Jeor.
 *   Hombres: 10*peso + 6.25*altura - 5*edad + 5
 *   Mujeres: 10*peso + 6.25*altura - 5*edad - 161
 */
export function mifflinStJeor({ sexo, pesoKg, alturaCm, edad }: BasalInput): number {
  const base = 10 * pesoKg + 6.25 * alturaCm - 5 * edad;
  const bmr = sexo === 'masculino' ? base + 5 : base - 161;
  return Math.round(bmr);
}

/**
 * Gasto energético total estimado (TDEE) por factor de actividad.
 */
export function tdeeFromActivity(bmr: number, factorActividad: number): number {
  return Math.round(bmr * factorActividad);
}

export type MetodoCalorias = 'modo1' | 'modo2' | 'modo3';

export interface DeficitInput {
  metodo: MetodoCalorias;
  bmr: number;
  factorActividad: number;
  caloriasConsumidas: number;
  caloriasTotalesReloj?: number | null; // modo 1
  caloriasActivasReloj?: number | null; // modo 2
  pasos?: number | null; // modo 3
  caloriasEjercicio?: number | null; // modo 3
}

export interface DeficitResult {
  gastoTotal: number;
  deficit: number; // positivo = déficit (bien), negativo = superávit
  metodo: MetodoCalorias;
  detalle: string;
}

/**
 * Calcula el gasto total y el déficit según el método elegido.
 *
 * Modo 1 — Reloj con calorías TOTALES:
 *   gasto = calorías totales del reloj
 *   déficit = totales - consumidas
 *
 * Modo 2 — Reloj con calorías ACTIVAS:
 *   gasto = BMR + activas    (evita duplicar: activas ya incluyen pasos/gym)
 *   déficit = gasto - consumidas
 *
 * Modo 3 — Estimación manual:
 *   gasto = BMR*factor + calorías por pasos + calorías de ejercicio
 *   (usar sólo si el reloj no entrega calorías; aquí SÍ se suman pasos/gym)
 */
export function calcularDeficit(input: DeficitInput): DeficitResult {
  const {
    metodo,
    bmr,
    factorActividad,
    caloriasConsumidas,
    caloriasTotalesReloj,
    caloriasActivasReloj,
    pasos,
    caloriasEjercicio,
  } = input;

  if (metodo === 'modo1' && caloriasTotalesReloj != null) {
    const gastoTotal = caloriasTotalesReloj;
    return {
      gastoTotal,
      deficit: Math.round(gastoTotal - caloriasConsumidas),
      metodo,
      detalle: 'Calorías totales del reloj − consumidas',
    };
  }

  if (metodo === 'modo2' && caloriasActivasReloj != null) {
    const gastoTotal = bmr + caloriasActivasReloj;
    return {
      gastoTotal: Math.round(gastoTotal),
      deficit: Math.round(gastoTotal - caloriasConsumidas),
      metodo,
      detalle: 'Metabolismo basal + calorías activas del reloj − consumidas',
    };
  }

  // Modo 3 (o fallback si faltan datos del reloj)
  const kcalPasos = pasos != null ? estimarCaloriasPasos(pasos) : 0;
  const kcalEjercicio = caloriasEjercicio ?? 0;
  const gastoTotal = Math.round(bmr * factorActividad + kcalPasos + kcalEjercicio);
  return {
    gastoTotal,
    deficit: Math.round(gastoTotal - caloriasConsumidas),
    metodo: 'modo3',
    detalle: 'Basal × factor de actividad + pasos + ejercicio − consumidas',
  };
}

/**
 * Estimación simple de calorías por pasos (~0.04 kcal por paso).
 * Aproximación general; el valor real depende de peso, ritmo y terreno.
 */
export function estimarCaloriasPasos(pasos: number): number {
  return Math.round(pasos * 0.04);
}

/**
 * Pérdida teórica de grasa a partir de un déficit acumulado.
 *   kg = déficit acumulado / 7700
 * Es una ESTIMACIÓN: el peso real varía por agua, glucógeno, sodio y digestión.
 */
export function perdidaTeoricaKg(deficitAcumulado: number): number {
  return Math.round((deficitAcumulado / 7700) * 100) / 100;
}
