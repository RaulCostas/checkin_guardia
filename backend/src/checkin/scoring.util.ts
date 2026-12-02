import { NivelRiesgo } from './entities/checkin-guardia.entity';

export interface RespuestasClinicas {
  pss1: number;
  pss2: number;
  pss3: number;
  pss4: number;
  gad1: number;
  gad2: number;
  phq1: number;
  phq2: number;
  phq9: number;
  mbiAe: number;
  mbiDp: number;
  auditc1: number;
  auditc2: number;
  auditc3: number;
  sust1: number;
}

export interface ResultadoClinico {
  auditc2Efectivo: number;
  auditc3Efectivo: number;
  puntajeEstres: number;
  riesgoEstres: NivelRiesgo;
  puntajeAnsiedad: number;
  riesgoAnsiedad: NivelRiesgo;
  puntajeDepresion: number;
  riesgoDepresion: NivelRiesgo;
  alertaRiesgoSuicida: boolean;
  riesgoAnimo: NivelRiesgo;
  puntajeBurnout: number;
  riesgoBurnout: NivelRiesgo;
  puntajeConsumo: number;
  riesgoConsumo: NivelRiesgo;
  alertaCritica: boolean;
  prioridadClinica: string;
}

const PESO_RIESGO: Record<NivelRiesgo, number> = {
  Bajo: 0,
  Moderado: 1,
  Alto: 2,
};

function evaluarUmbral(valor: number, [moderado, alto]: [number, number]): NivelRiesgo {
  if (valor >= alto) return 'Alto';
  if (valor >= moderado) return 'Moderado';
  return 'Bajo';
}

function maxRiesgo(...niveles: NivelRiesgo[]): NivelRiesgo {
  return niveles.reduce<NivelRiesgo>(
    (acc, cur) => (PESO_RIESGO[cur] > PESO_RIESGO[acc] ? cur : acc),
    'Bajo',
  );
}

/**
 * Replica exactamente la lógica de puntuación del instrumento Check-in de Guardia:
 * - PSS-4: PSS_1 + (4 - PSS_2) + (4 - PSS_3) + PSS_4  | umbrales [6, 10]
 * - GAD-2: GAD_1 + GAD_2                              | umbrales [3, 5]
 * - PHQ-2 + ítem 9: PHQ_1 + PHQ_2                     | umbrales [3, 5]; ítem 9 > 0 => alerta suicida + riesgo ánimo Alto
 * - MBI-2: MBI_AE + MBI_DP                            | AE>=4 o DP>=4 => Alto; AE>=3 o DP>=3 => Moderado
 * - AUDIT-C + SUST_1: si AUDITC_1 === 0 => AUDITC_2 = AUDITC_3 = 0;
 *   AUDIT-C umbrales [3, 8], SUST_1 >= 2 Alto / === 1 Moderado; riesgo consumo = max(AUDIT-C, SUST_1)
 */
export function calcularResultadosClinicos(r: RespuestasClinicas): ResultadoClinico {
  const auditc2Efectivo = r.auditc1 === 0 ? 0 : r.auditc2;
  const auditc3Efectivo = r.auditc1 === 0 ? 0 : r.auditc3;

  const puntajeEstres = r.pss1 + (4 - r.pss2) + (4 - r.pss3) + r.pss4;
  const puntajeAnsiedad = r.gad1 + r.gad2;
  const puntajeDepresion = r.phq1 + r.phq2;
  const alertaRiesgoSuicida = r.phq9 > 0;
  const puntajeBurnout = r.mbiAe + r.mbiDp;
  const puntajeConsumo = r.auditc1 + auditc2Efectivo + auditc3Efectivo;

  const riesgoEstres = evaluarUmbral(puntajeEstres, [6, 10]);
  const riesgoAnsiedad = evaluarUmbral(puntajeAnsiedad, [3, 5]);
  const riesgoDepresion = evaluarUmbral(puntajeDepresion, [3, 5]);
  const riesgoAnimo: NivelRiesgo = alertaRiesgoSuicida ? 'Alto' : riesgoDepresion;

  const riesgoBurnout: NivelRiesgo =
    r.mbiAe >= 4 || r.mbiDp >= 4
      ? 'Alto'
      : r.mbiAe >= 3 || r.mbiDp >= 3
        ? 'Moderado'
        : 'Bajo';

  const riesgoAuditc = evaluarUmbral(puntajeConsumo, [3, 8]);
  const riesgoSust: NivelRiesgo =
    r.sust1 >= 2 ? 'Alto' : r.sust1 === 1 ? 'Moderado' : 'Bajo';
  const riesgoConsumo = maxRiesgo(riesgoAuditc, riesgoSust);

  const riesgos = [
    riesgoEstres,
    riesgoAnsiedad,
    riesgoAnimo,
    riesgoBurnout,
    riesgoConsumo,
  ];
  const hayAlto = riesgos.includes('Alto');
  const hayModerado = riesgos.includes('Moderado');
  const alertaCritica = alertaRiesgoSuicida || hayAlto;

  const prioridadClinica = alertaRiesgoSuicida
    ? 'P1-URGENTE (item 9 positivo)'
    : hayAlto
      ? 'P2-ALTA'
      : hayModerado
        ? 'P3-MODERADA (seguimiento)'
        : 'P4-BAJA (rutina)';

  return {
    auditc2Efectivo,
    auditc3Efectivo,
    puntajeEstres,
    riesgoEstres,
    puntajeAnsiedad,
    riesgoAnsiedad,
    puntajeDepresion,
    riesgoDepresion,
    alertaRiesgoSuicida,
    riesgoAnimo,
    puntajeBurnout,
    riesgoBurnout,
    puntajeConsumo,
    riesgoConsumo,
    alertaCritica,
    prioridadClinica,
  };
}
