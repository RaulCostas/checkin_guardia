import {
  COLUMNAS_DETALLE,
  COLUMNAS_PRINCIPALES,
  CONFIG,
  NIVELES,
  OPCIONES_DIAS,
  PREGUNTAS,
  RIESGO_STYLES,
} from '../data/checkinData';
import type {
  CreateCheckinPayload,
  DimensionResultado,
  FormResidente,
  PreguntaId,
  RegistroCsv,
  RespuestasMap,
  ResultadoBienestar,
  RiesgoKey,
} from '../types/checkin';

const UMBRALES: Record<'estres' | 'ansiedad' | 'depresion' | 'auditc', [number, number]> = {
  estres: [6, 10],
  ansiedad: [3, 5],
  depresion: [3, 5],
  auditc: [3, 8],
};

export const PESO_RIESGO: Record<RiesgoKey, number> = {
  bajo: 0,
  moderado: 1,
  alto: 2,
};

export const ZONA_HORARIA_LIMA = 'America/Lima';

export const pad2 = (n: number) => String(n).padStart(2, '0');

export const formatearFecha = (d: Date): string => {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_LIMA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const get = (type: string) =>
    partes.find((p) => p.type === type)?.value ?? '00';
  const hora = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')} ${hora}:${get('minute')}`;
};

export const fechaLimaArchivo = (d: Date = new Date()): string =>
  formatearFecha(d).slice(0, 10);

export function debeSaltarPregunta(id: PreguntaId, respuestas: RespuestasMap): boolean {
  return (id === 'AUDITC_2' || id === 'AUDITC_3') && respuestas.AUDITC_1 === 0;
}

function evaluarUmbral(valor: number, [mod, alto]: [number, number]): RiesgoKey {
  if (valor >= alto) return 'alto';
  if (valor >= mod) return 'moderado';
  return 'bajo';
}

function maxRiesgo(...niveles: RiesgoKey[]): RiesgoKey {
  return niveles.reduce<RiesgoKey>(
    (acc, cur) => (PESO_RIESGO[cur] > PESO_RIESGO[acc] ? cur : acc),
    'bajo',
  );
}

export function calcularBienestar(respuestas: RespuestasMap): ResultadoBienestar {
  const val = (id: PreguntaId) => respuestas[id] ?? 0;

  const pss = val('PSS_1') + (4 - val('PSS_2')) + (4 - val('PSS_3')) + val('PSS_4');
  const gad = val('GAD_1') + val('GAD_2');
  const phq2 = val('PHQ_1') + val('PHQ_2');
  const item9 = val('PHQ_9');
  const ae = val('MBI_AE');
  const dp = val('MBI_DP');
  const auditc = val('AUDITC_1') + val('AUDITC_2') + val('AUDITC_3');
  const sust = val('SUST_1');

  const suicida = item9 > 0;
  const rDepPHQ2 = evaluarUmbral(phq2, UMBRALES.depresion);
  const rBurnout: RiesgoKey =
    ae >= 4 || dp >= 4 ? 'alto' : ae >= 3 || dp >= 3 ? 'moderado' : 'bajo';
  const rAuditc = evaluarUmbral(auditc, UMBRALES.auditc);
  const rSust: RiesgoKey = sust >= 2 ? 'alto' : sust === 1 ? 'moderado' : 'bajo';

  const dims: DimensionResultado[] = [
    {
      key: 'estres',
      nv: NIVELES[0],
      nombre: 'Estrés percibido',
      escala: 'PSS-4',
      puntaje: pss,
      max: 16,
      riesgo: evaluarUmbral(pss, UMBRALES.estres),
    },
    {
      key: 'ansiedad',
      nv: NIVELES[1],
      nombre: 'Ansiedad',
      escala: 'GAD-2',
      puntaje: gad,
      max: 6,
      riesgo: evaluarUmbral(gad, UMBRALES.ansiedad),
    },
    {
      key: 'animo',
      nv: NIVELES[2],
      nombre: 'Ánimo y seguridad',
      escala: 'PHQ-2 + ítem 9',
      puntaje: phq2,
      max: 6,
      riesgo: suicida ? 'alto' : rDepPHQ2,
      suicida,
      detalle: `Ítem 9: ${OPCIONES_DIAS[item9].t.toLowerCase()}`,
    },
    {
      key: 'burnout',
      nv: NIVELES[3],
      nombre: 'Batería profesional',
      escala: 'MBI-2',
      puntaje: ae + dp,
      max: 12,
      riesgo: rBurnout,
      detalle: `Agotamiento ${ae}/6 · Despersonalización ${dp}/6`,
    },
    {
      key: 'consumo',
      nv: NIVELES[4],
      nombre: 'Hábitos y consumo',
      escala: 'AUDIT-C',
      puntaje: auditc,
      max: 12,
      riesgo: maxRiesgo(rAuditc, rSust),
      detalle: `Automedicación/sustancias: ${OPCIONES_DIAS[sust].t.toLowerCase()}`,
    },
  ];

  const hayAlto = dims.some((d) => d.riesgo === 'alto');
  const hayModerado = dims.some((d) => d.riesgo === 'moderado');

  return {
    pss,
    gad,
    phq2,
    item9,
    ae,
    dp,
    auditc,
    sust,
    suicida,
    rDepPHQ2,
    dims,
    alerta: suicida || hayAlto,
    prioridad: suicida
      ? 'P1-URGENTE (item 9 positivo)'
      : hayAlto
        ? 'P2-ALTA'
        : hayModerado
          ? 'P3-MODERADA (seguimiento)'
          : 'P4-BAJA (rutina)',
  };
}

export function validarFormulario(form: FormResidente): Partial<Record<keyof FormResidente, string>> {
  const errores: Partial<Record<keyof FormResidente, string>> = {};
  const nombresLimpio = form.nombres.trim().replace(/\s+/g, ' ');

  if (!nombresLimpio) {
    errores.nombres = 'Escribe tus nombres y apellidos.';
  } else if (
    !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(nombresLimpio) ||
    nombresLimpio.split(' ').length < 2
  ) {
    errores.nombres = 'Incluye al menos un nombre y un apellido (solo letras).';
  }

  if (!/^\d{8}$/.test(form.dni)) {
    errores.dni = 'El DNI debe tener exactamente 8 dígitos.';
  }

  const edadNum = Number(form.edad);
  if (!form.edad) {
    errores.edad = 'Indica tu edad.';
  } else if (!Number.isInteger(edadNum) || edadNum < 20 || edadNum > 75) {
    errores.edad = 'Ingresa una edad entre 20 y 75 años.';
  }

  if (!form.anio) {
    errores.anio = 'Selecciona tu año de residentado.';
  }

  if (!form.universidad) {
    errores.universidad = 'Selecciona tu universidad.';
  }

  if (!form.especialidad) {
    errores.especialidad = 'Selecciona tu especialidad.';
  } else if (
    form.especialidad === 'Otra' &&
    form.especialidadOtra.trim().length < 3
  ) {
    errores.especialidad = 'Escribe el nombre de tu especialidad.';
  }

  return errores;
}

export function construirPayloadApi(
  form: FormResidente,
  respuestas: RespuestasMap,
  duracionSeg: number,
): CreateCheckinPayload {
  const val = (id: PreguntaId) => respuestas[id] ?? 0;
  return {
    nombresApellidos: form.nombres.trim().replace(/\s+/g, ' '),
    dni: form.dni,
    edad: Number(form.edad),
    anioResidencia: form.anio as 'R1' | 'R2' | 'R3' | 'R4',
    universidad: form.universidad,
    especialidad:
      form.especialidad === 'Otra'
        ? form.especialidadOtra.trim()
        : form.especialidad,
    duracionSeg,
    pss1: val('PSS_1'),
    pss2: val('PSS_2'),
    pss3: val('PSS_3'),
    pss4: val('PSS_4'),
    gad1: val('GAD_1'),
    gad2: val('GAD_2'),
    phq1: val('PHQ_1'),
    phq2: val('PHQ_2'),
    phq9: val('PHQ_9'),
    mbiAe: val('MBI_AE'),
    mbiDp: val('MBI_DP'),
    auditc1: val('AUDITC_1'),
    auditc2: val('AUDITC_2'),
    auditc3: val('AUDITC_3'),
    sust1: val('SUST_1'),
  };
}

export function construirRegistroCsv(
  form: FormResidente,
  res: ResultadoBienestar,
  respuestas: RespuestasMap,
  fecha: Date,
  duracionSeg: number,
): RegistroCsv {
  const dimMap = Object.fromEntries(res.dims.map((d) => [d.key, d]));
  const registro: RegistroCsv = {
    Fecha: formatearFecha(fecha),
    Nombres_Apellidos: form.nombres.trim().replace(/\s+/g, ' '),
    DNI: form.dni,
    Edad: Number(form.edad),
    Anio_Residencia: form.anio,
    Universidad: form.universidad,
    Especialidad:
      form.especialidad === 'Otra'
        ? form.especialidadOtra.trim()
        : form.especialidad,
    Puntaje_Estres: res.pss,
    Riesgo_Estres: RIESGO_STYLES[dimMap.estres.riesgo].csv,
    Puntaje_Ansiedad: res.gad,
    Riesgo_Ansiedad: RIESGO_STYLES[dimMap.ansiedad.riesgo].csv,
    Puntaje_Depresion: res.phq2,
    Alerta_Riesgo_Suicida: res.suicida ? 'SI' : 'NO',
    Puntaje_Burnout: res.ae + res.dp,
    Riesgo_Burnout: RIESGO_STYLES[dimMap.burnout.riesgo].csv,
    Puntaje_Consumo: res.auditc,
    Riesgo_Consumo: RIESGO_STYLES[dimMap.consumo.riesgo].csv,
    Prioridad_Clinica: res.prioridad,
    Riesgo_Depresion: RIESGO_STYLES[res.rDepPHQ2].csv,
    Duracion_seg: duracionSeg,
  };

  PREGUNTAS.forEach((p) => {
    registro[p.id] = respuestas[p.id] ?? '';
  });

  return registro;
}

export function escaparCeldaCsv(valor: unknown, sep: string): string {
  let texto = String(valor ?? '');
  if (/^[=+\-@]/.test(texto)) {
    texto = `'${texto}`;
  }
  if (texto.includes(sep) || /["\r\n]/.test(texto)) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

export function generarCsvRegistro(
  registro: RegistroCsv,
  sep = CONFIG.CSV_SEPARADOR,
): string {
  const columnas = [...COLUMNAS_PRINCIPALES, ...COLUMNAS_DETALLE];
  return [
    columnas.join(sep),
    columnas.map((col) => escaparCeldaCsv(registro[col], sep)).join(sep),
  ].join('\r\n');
}

export function descargarCsvArchivo(filename: string, contenidoCsv: string): { ok: boolean; msg: string } {
  try {
    const bom = '\uFEFF' + contenidoCsv;
    const url = URL.createObjectURL(
      new Blob([bom], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return { ok: true, msg: 'Descarga iniciada.' };
  } catch {
    return { ok: false, msg: 'No se pudo descargar el archivo.' };
  }
}
