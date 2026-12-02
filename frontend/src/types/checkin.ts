export type RiesgoKey = 'bajo' | 'moderado' | 'alto';
export type RiesgoCsv = 'Bajo' | 'Moderado' | 'Alto';
export type TonoKey = 'sky' | 'cyan' | 'indigo' | 'blue' | 'teal';
export type AnioResidencia = '' | 'R1' | 'R2' | 'R3' | 'R4';

export type PreguntaId =
  | 'PSS_1'
  | 'PSS_2'
  | 'PSS_3'
  | 'PSS_4'
  | 'GAD_1'
  | 'GAD_2'
  | 'PHQ_1'
  | 'PHQ_2'
  | 'PHQ_9'
  | 'MBI_AE'
  | 'MBI_DP'
  | 'AUDITC_1'
  | 'AUDITC_2'
  | 'AUDITC_3'
  | 'SUST_1';

export type DimensionKey =
  | 'estres'
  | 'ansiedad'
  | 'animo'
  | 'burnout'
  | 'consumo';

export interface OpcionRespuesta {
  v: number;
  t: string;
}

export interface Pregunta {
  id: PreguntaId;
  texto: string;
  opciones: OpcionRespuesta[];
  inversa?: boolean;
  nota?: string;
  consigna?: string;
}

export interface PreguntaPlana extends Pregunta {
  l: number;
  q: number;
}

export interface Nivel {
  n: number;
  tono: TonoKey;
  titulo: string;
  escala: string;
  insignia: string;
  consigna: string;
  ayuda?: string;
  preguntas: Pregunta[];
  psico: {
    titulo: string;
    texto: string;
  };
}

export interface FormResidente {
  nombres: string;
  dni: string;
  edad: string;
  anio: AnioResidencia;
  universidad: string;
  especialidad: string;
  especialidadOtra: string;
}

export type RespuestasMap = Partial<Record<PreguntaId, number>>;

export interface DimensionResultado {
  key: DimensionKey;
  nv: Nivel;
  nombre: string;
  escala: string;
  puntaje: number;
  max: number;
  riesgo: RiesgoKey;
  suicida?: boolean;
  detalle?: string;
}

export interface ResultadoBienestar {
  pss: number;
  gad: number;
  phq2: number;
  item9: number;
  ae: number;
  dp: number;
  auditc: number;
  sust: number;
  suicida: boolean;
  rDepPHQ2: RiesgoKey;
  dims: DimensionResultado[];
  alerta: boolean;
  prioridad: string;
}

export interface RegistroCsv {
  Fecha: string;
  Nombres_Apellidos: string;
  DNI: string;
  Edad: number;
  Anio_Residencia: string;
  Universidad: string;
  Especialidad: string;
  Puntaje_Estres: number;
  Riesgo_Estres: RiesgoCsv;
  Puntaje_Ansiedad: number;
  Riesgo_Ansiedad: RiesgoCsv;
  Puntaje_Depresion: number;
  Alerta_Riesgo_Suicida: 'SI' | 'NO';
  Puntaje_Burnout: number;
  Riesgo_Burnout: RiesgoCsv;
  Puntaje_Consumo: number;
  Riesgo_Consumo: RiesgoCsv;
  Prioridad_Clinica: string;
  Riesgo_Depresion: RiesgoCsv;
  Duracion_seg: number;
  [key: string]: string | number;
}

export interface CreateCheckinPayload {
  nombresApellidos: string;
  dni: string;
  edad: number;
  anioResidencia: 'R1' | 'R2' | 'R3' | 'R4';
  universidad: string;
  especialidad: string;
  duracionSeg: number;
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

export interface CheckinGuardiaRecord extends CreateCheckinPayload {
  id: string;
  puntajeEstres: number;
  riesgoEstres: RiesgoCsv;
  puntajeAnsiedad: number;
  riesgoAnsiedad: RiesgoCsv;
  puntajeDepresion: number;
  riesgoDepresion: RiesgoCsv;
  alertaRiesgoSuicida: boolean;
  riesgoAnimo: RiesgoCsv;
  puntajeBurnout: number;
  riesgoBurnout: RiesgoCsv;
  puntajeConsumo: number;
  riesgoConsumo: RiesgoCsv;
  alertaCritica: boolean;
  prioridadClinica: string;
  createdAt: string;
}

export type EstadoEnvio = 'idle' | 'enviando' | 'ok' | 'error';
