/**
 * Cálculos y clasificación cetogénica.
 */

export interface Macros {
  calorias: number;
  proteina: number;
  grasa: number;
  carbohidratos: number;
  fibra: number;
}

/** Carbohidratos netos = carbohidratos totales − fibra (mínimo 0). */
export function carbosNetos(carbohidratos: number, fibra: number): number {
  return Math.max(carbohidratos - fibra, 0);
}

export type KetoNivel = 'verde' | 'amarillo' | 'naranja' | 'rojo';

export interface KetoEstado {
  nivel: KetoNivel;
  color: string;
  etiqueta: string;
  compatible: boolean;
}

/**
 * Clasifica el consumo de carbohidratos netos:
 *   Verde:    0–25 g
 *   Amarillo: 26–30 g
 *   Naranja:  31–40 g
 *   Rojo:     >40 g
 */
export function clasificarKeto(carbosNetosG: number): KetoEstado {
  if (carbosNetosG <= 25) {
    return { nivel: 'verde', color: '#22d39a', etiqueta: 'Consumo compatible con cetosis', compatible: true };
  }
  if (carbosNetosG <= 30) {
    return { nivel: 'amarillo', color: '#eab308', etiqueta: 'En el límite del rango keto', compatible: true };
  }
  if (carbosNetosG <= 40) {
    return { nivel: 'naranja', color: '#f59e0b', etiqueta: 'Fuera del rango recomendado', compatible: false };
  }
  return { nivel: 'rojo', color: '#ef4444', etiqueta: 'Muy por encima del rango keto', compatible: false };
}

/**
 * Calcula los macros de una porción a partir de valores por porción base.
 * @param base valores nutricionales de la porción de referencia
 * @param cantidad cantidad consumida (mismas unidades que porcionBase)
 * @param porcionBase tamaño de la porción de referencia
 */
export function escalarMacros(base: Macros, cantidad: number, porcionBase: number): Macros {
  const factor = porcionBase > 0 ? cantidad / porcionBase : 0;
  return {
    calorias: round1(base.calorias * factor),
    proteina: round1(base.proteina * factor),
    grasa: round1(base.grasa * factor),
    carbohidratos: round1(base.carbohidratos * factor),
    fibra: round1(base.fibra * factor),
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
