/**
 * Reglas de alertas alimenticias y de seguridad.
 */

export type AlertaNivel = 'info' | 'warn' | 'danger';

export interface Alerta {
  nivel: AlertaNivel;
  mensaje: string;
}

export interface AlertaInput {
  calorias: number;
  limiteCalorias: number;
  carbosNetos: number;
  limiteCarbos: number;
  proteina: number;
  metaProteinaMin: number;
  deficitDiario?: number | null;
  diasSinRegistro?: number;
}

export function evaluarAlertas(i: AlertaInput): Alerta[] {
  const out: Alerta[] = [];

  if (i.calorias > i.limiteCalorias) {
    out.push({ nivel: 'danger', mensaje: `Has superado tu límite diario de ${i.limiteCalorias} kcal` });
  } else if (i.calorias >= 1700) {
    out.push({ nivel: 'warn', mensaje: 'Vas en 1.700 kcal, te acercas al límite diario' });
  } else if (i.calorias >= 1500) {
    out.push({ nivel: 'info', mensaje: 'Vas en 1.500 kcal' });
  }

  if (i.carbosNetos > 40) {
    out.push({ nivel: 'danger', mensaje: 'Carbohidratos netos muy por encima del rango keto' });
  } else if (i.carbosNetos > i.limiteCarbos) {
    out.push({ nivel: 'warn', mensaje: `Superaste los ${i.limiteCarbos} g de carbohidratos netos` });
  }

  if (i.calorias > 800 && i.proteina < i.metaProteinaMin * 0.5) {
    out.push({ nivel: 'warn', mensaje: 'Proteína demasiado baja para el consumo del día' });
  }

  if (i.deficitDiario != null && i.deficitDiario > 1200) {
    out.push({ nivel: 'warn', mensaje: 'Déficit muy alto (>1.200 kcal). Vigila mareos o agotamiento' });
  }

  if ((i.diasSinRegistro ?? 0) >= 2) {
    out.push({ nivel: 'warn', mensaje: `Llevas ${i.diasSinRegistro} días sin registrar` });
  }

  return out;
}
