import type {
  DimensionKey,
  FormResidente,
  Nivel,
  OpcionRespuesta,
  PreguntaPlana,
  RiesgoCsv,
  RiesgoKey,
  TonoKey,
} from '../types/checkin';

export const CONFIG = {
  CSV_SEPARADOR: ',',
  PERIODO: 'las últimas 2 semanas',
  CONTACTO: {
    servicio: 'Equipo de Salud Mental y Medicina Ocupacional',
    hospital: 'Hospital Nacional PNP "Luis N. Sáenz"',
    responsable: 'Dr. Jhasmany Ricardo Ojeda Cardona',
    telefono: '',
    whatsapp: '',
    correo: '',
  },
};

const crearOpciones = (textos: string[]): OpcionRespuesta[] =>
  textos.map((t, v) => ({ v, t }));

export const OPCIONES_PSS = crearOpciones([
  'Nunca',
  'Casi nunca',
  'De vez en cuando',
  'A menudo',
  'Muy a menudo',
]);

export const OPCIONES_DIAS = crearOpciones([
  'Ningún día',
  'Varios días',
  'Más de la mitad de los días',
  'Casi todos los días',
]);

export const OPCIONES_MBI = crearOpciones([
  'Nunca',
  'Pocas veces al año o menos',
  'Una vez al mes o menos',
  'Unas pocas veces al mes',
  'Una vez a la semana',
  'Unas pocas veces a la semana',
  'Todos los días',
]);

export const OPCIONES_AUDITC_1 = crearOpciones([
  'Nunca',
  'Una vez al mes o menos',
  'De 2 a 4 veces al mes',
  'De 2 a 3 veces por semana',
  '4 o más veces por semana',
]);

export const OPCIONES_AUDITC_2 = crearOpciones([
  '1 o 2',
  '3 o 4',
  '5 o 6',
  '7 a 9',
  '10 o más',
]);

export const OPCIONES_AUDITC_3 = crearOpciones([
  'Nunca',
  'Menos de una vez al mes',
  'Mensualmente',
  'Semanalmente',
  'A diario o casi a diario',
]);

export const TONOS: Record<
  TonoKey,
  { bg: string; soft: string; text: string; border: string }
> = {
  sky: {
    bg: 'bg-sky-500',
    soft: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
  },
  cyan: {
    bg: 'bg-cyan-600',
    soft: 'bg-cyan-50',
    text: 'text-cyan-700',
    border: 'border-cyan-200',
  },
  indigo: {
    bg: 'bg-indigo-500',
    soft: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
  },
  blue: {
    bg: 'bg-blue-600',
    soft: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  teal: {
    bg: 'bg-teal-600',
    soft: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
  },
};

export const NIVELES: Nivel[] = [
  {
    n: 1,
    tono: 'sky',
    titulo: 'Termómetro Rápido de Estrés',
    escala: 'PSS-4 · Estrés percibido',
    insignia: 'Termómetro Consciente',
    consigna: `En ${CONFIG.PERIODO}, ¿con qué frecuencia…`,
    preguntas: [
      {
        id: 'PSS_1',
        texto:
          '…has sentido que eras incapaz de controlar las cosas importantes de tu vida?',
        opciones: OPCIONES_PSS,
      },
      {
        id: 'PSS_2',
        texto:
          '…te has sentido seguro/a de tu capacidad para manejar tus problemas personales?',
        opciones: OPCIONES_PSS,
        inversa: true,
      },
      {
        id: 'PSS_3',
        texto: '…has sentido que las cosas te iban bien?',
        opciones: OPCIONES_PSS,
        inversa: true,
      },
      {
        id: 'PSS_4',
        texto:
          '…has sentido que las dificultades se acumulaban tanto que no podías superarlas?',
        opciones: OPCIONES_PSS,
      },
    ],
    psico: {
      titulo: 'El estrés no es debilidad: es fisiología',
      texto:
        'Cuando la demanda asistencial supera tu sensación de control, el cuerpo entra en modo alarma. Notarlo a tiempo es lo que permite regularlo, igual que vigilas un signo vital.',
    },
  },
  {
    n: 2,
    tono: 'cyan',
    titulo: 'Radar de Ansiedad',
    escala: 'GAD-2 · Ansiedad',
    insignia: 'Radar Calibrado',
    consigna: `Durante ${CONFIG.PERIODO}, ¿con qué frecuencia te han molestado los siguientes problemas?`,
    preguntas: [
      {
        id: 'GAD_1',
        texto: 'Sentirse nervioso(a), ansioso(a) o con los nervios de punta',
        opciones: OPCIONES_DIAS,
      },
      {
        id: 'GAD_2',
        texto: 'No poder dejar de preocuparse o no poder controlar la preocupación',
        opciones: OPCIONES_DIAS,
      },
    ],
    psico: {
      titulo: 'Tu exhalación es un freno',
      texto:
        'La ansiedad es una alarma útil que en la residencia puede quedarse encendida. Exhalar más lento de lo que inhalas activa el sistema parasimpático en segundos. Al final lo practicarás.',
    },
  },
  {
    n: 3,
    tono: 'indigo',
    titulo: 'Brújula del Ánimo y Seguridad',
    escala: 'PHQ-2 + ítem 9 del PHQ-9',
    insignia: 'Brújula Activa',
    consigna: `Durante ${CONFIG.PERIODO}, ¿con qué frecuencia te han molestado los siguientes problemas?`,
    preguntas: [
      {
        id: 'PHQ_1',
        texto: 'Poco interés o placer en hacer las cosas',
        opciones: OPCIONES_DIAS,
      },
      {
        id: 'PHQ_2',
        texto: 'Sentirse decaído(a), deprimido(a) o sin esperanzas',
        opciones: OPCIONES_DIAS,
      },
      {
        id: 'PHQ_9',
        texto:
          'Pensamientos de que estaría mejor muerto(a) o de lastimarse de alguna manera',
        opciones: OPCIONES_DIAS,
        nota: 'Responde con sinceridad: esta pregunta existe para cuidarte.',
      },
    ],
    psico: {
      titulo: 'Pedir ayuda también es profesionalismo',
      texto:
        'Más de 1 de cada 4 residentes presenta síntomas depresivos durante su formación (Mata et al., JAMA 2015). No es falta de vocación: es una señal clínica que merece la misma atención que darías a un paciente.',
    },
  },
  {
    n: 4,
    tono: 'blue',
    titulo: 'Nivel de Batería Profesional',
    escala: 'MBI-2 · Burnout (ítems únicos)',
    insignia: 'Batería Revisada',
    consigna: '¿Con qué frecuencia te ocurre lo siguiente?',
    preguntas: [
      {
        id: 'MBI_AE',
        texto:
          'Me siento emocionalmente agotado/a por mi trabajo y mis guardias.',
        opciones: OPCIONES_MBI,
      },
      {
        id: 'MBI_DP',
        texto:
          'Me he vuelto más insensible con las personas desde que ejerzo la residencia.',
        opciones: OPCIONES_MBI,
      },
    ],
    psico: {
      titulo: 'Cuidar tu batería es cuidar a tus pacientes',
      texto:
        'El burnout no es un fracaso personal: surge del desajuste sostenido entre demandas y recursos. Detectarlo temprano protege tu salud y la seguridad de quienes atiendes.',
    },
  },
  {
    n: 5,
    tono: 'teal',
    titulo: 'Escudo de Hábitos y Consumo',
    escala: 'AUDIT-C + automedicación',
    insignia: 'Escudo Protector',
    consigna: 'Pensando en el último año:',
    ayuda:
      '1 bebida ≈ 1 cerveza personal (330 ml), 1 copa de vino (140 ml) o 1 trago de pisco/ron (40 ml). Una botella grande de cerveza (620 ml) ≈ 2 bebidas.',
    preguntas: [
      {
        id: 'AUDITC_1',
        texto: '¿Con qué frecuencia consumes alguna bebida alcohólica?',
        opciones: OPCIONES_AUDITC_1,
      },
      {
        id: 'AUDITC_2',
        texto:
          '¿Cuántas bebidas alcohólicas sueles tomar en un día típico en que bebes?',
        opciones: OPCIONES_AUDITC_2,
      },
      {
        id: 'AUDITC_3',
        texto:
          '¿Con qué frecuencia tomas 6 o más bebidas alcohólicas en una sola ocasión?',
        opciones: OPCIONES_AUDITC_3,
      },
      {
        id: 'SUST_1',
        consigna: `En ${CONFIG.PERIODO}:`,
        texto:
          '¿Con qué frecuencia usaste, por tu cuenta, medicamentos para dormir, mantenerte despierto/a o rendir más (benzodiacepinas, zolpidem, modafinilo, metilfenidato…) u otras sustancias (cannabis, cocaína…)?',
        nota: 'Por tu cuenta = sin indicación de un médico tratante.',
        opciones: OPCIONES_DIAS,
      },
    ],
    psico: {
      titulo: '¡Check-in completo!',
      texto:
        'Gracias por regalarte estos minutos. A continuación verás tu perfil por dimensiones y estrategias breves que puedes usar en tu próxima guardia.',
    },
  },
];

export const PREGUNTAS: PreguntaPlana[] = NIVELES.flatMap((nivel, l) =>
  nivel.preguntas.map((pregunta, q) => ({ ...pregunta, l, q })),
);

export const TOTAL_PREGUNTAS = PREGUNTAS.length;

export const RIESGO_STYLES: Record<
  RiesgoKey,
  { label: string; pill: string; bar: string; csv: RiesgoCsv }
> = {
  bajo: {
    label: 'Riesgo bajo',
    pill: 'bg-emerald-100 text-emerald-800',
    bar: 'bg-emerald-500',
    csv: 'Bajo',
  },
  moderado: {
    label: 'Riesgo moderado',
    pill: 'bg-amber-100 text-amber-800',
    bar: 'bg-amber-500',
    csv: 'Moderado',
  },
  alto: {
    label: 'Riesgo alto',
    pill: 'bg-rose-100 text-rose-800',
    bar: 'bg-rose-500',
    csv: 'Alto',
  },
};

export const INTERPRETACIONES: Record<DimensionKey, Record<RiesgoKey, string>> = {
  estres: {
    bajo: 'Tu percepción de control se mantiene. Sigue protegiendo tus pausas.',
    moderado:
      'Hay señales de sobrecarga. Buen momento para ajustar ritmos y pedir apoyo concreto.',
    alto: 'Tu estrés percibido es alto. Mereces apoyo: hablarlo con un profesional ayuda a recuperar el control.',
  },
  ansiedad: {
    bajo: 'Sin indicadores relevantes de ansiedad.',
    moderado:
      'GAD-2 positivo (≥ 3). Conviene una evaluación más completa (GAD-7).',
    alto: 'Síntomas ansiosos casi diarios. Te recomendamos una evaluación con Salud Mental.',
  },
  animo: {
    bajo: 'Sin indicadores relevantes de ánimo bajo.',
    moderado: 'PHQ-2 positivo (≥ 3). Conviene completar una evaluación (PHQ-9).',
    alto: 'Síntomas depresivos frecuentes. Te recomendamos una evaluación pronto.',
  },
  burnout: {
    bajo: 'Tu batería profesional está conservada.',
    moderado:
      'Agotamiento o distanciamiento algunas veces al mes: señal temprana que vale cuidar.',
    alto: 'Agotamiento o despersonalización semanal o más: compatible con burnout.',
  },
  consumo: {
    bajo: 'Sin indicadores de consumo de riesgo.',
    moderado: 'Patrón a vigilar: AUDIT-C ≥ 3 o automedicación ocasional.',
    alto: 'Consumo de riesgo o automedicación frecuente. Hay formas más seguras de dormir y rendir.',
  },
};

export const ESTRATEGIAS: Record<DimensionKey, { t: string; d: string }[]> = {
  estres: [
    {
      t: 'Técnica STOP · 30 s',
      d: 'Para lo que haces. Toma una respiración lenta. Observa qué sientes en el cuerpo y qué piensas. Prosigue eligiendo tu siguiente acción.',
    },
    {
      t: 'Triaje de tu propia carga',
      d: 'Anota tus pendientes, marca 3 críticos y pide ayuda explícita para el resto. Pedir apoyo en guardia es seguridad del paciente.',
    },
  ],
  ansiedad: [
    {
      t: 'Suspiro fisiológico · 1–3 ciclos',
      d: 'Inhala por la nariz, añade un segundo sorbo corto de aire y exhala lento por la boca hasta vaciar. Pruébalo abajo.',
    },
    {
      t: 'Anclaje 5-4-3-2-1',
      d: '5 cosas que ves, 4 que tocas, 3 que oyes, 2 que hueles, 1 que saboreas. Vuelve al presente entre paciente y paciente.',
    },
  ],
  animo: [
    {
      t: 'Una conexión por guardia',
      d: 'Comparte un café o 5 minutos con un colega de confianza. El apoyo entre pares protege.',
    },
    {
      t: 'Háblate como a un colega',
      d: 'Si un R1 te contara lo que sientes, ¿qué le dirías? Dítelo a ti, con la misma amabilidad.',
    },
  ],
  burnout: [
    {
      t: 'Micro-pausa de 90 s',
      d: 'Entre pacientes, lávate las manos con atención plena: siente el agua, suelta los hombros, exhala largo.',
    },
    {
      t: 'Ritual de cierre de guardia',
      d: 'Antes de salir: 3 cosas que salieron bien, 1 pendiente bien entregado y una frase para dejar la guardia en el hospital.',
    },
  ],
  consumo: [
    {
      t: 'Descanso post-guardia sin químicos',
      d: 'Oscuridad, antifaz y tapones. El alcohol para "bajar" fragmenta el sueño reparador.',
    },
    {
      t: 'Cafeína con estrategia',
      d: 'Úsala al inicio de la guardia y evítala en las ~6 h previas a dormir. Evita hipnóticos o estimulantes por tu cuenta.',
    },
  ],
};

export const COLUMNAS_PRINCIPALES = [
  'Fecha',
  'Nombres_Apellidos',
  'DNI',
  'Edad',
  'Anio_Residencia',
  'Universidad',
  'Especialidad',
  'Puntaje_Estres',
  'Riesgo_Estres',
  'Puntaje_Ansiedad',
  'Riesgo_Ansiedad',
  'Puntaje_Depresion',
  'Alerta_Riesgo_Suicida',
  'Puntaje_Burnout',
  'Riesgo_Burnout',
  'Puntaje_Consumo',
  'Riesgo_Consumo',
  'Prioridad_Clinica',
] as const;

export const COLUMNAS_DETALLE = [
  'Riesgo_Depresion',
  'Duracion_seg',
  ...PREGUNTAS.map((p) => p.id),
] as const;

export const UNIVERSIDADES = [
  'Universidad Nacional Mayor de San Marcos (UNMSM)',
  'Universidad Nacional Federico Villarreal (UNFV)',
  'Universidad Ricardo Palma (URP)',
  'Universidad de San Martín de Porres (USMP)',
];

export const ESPECIALIDADES = [
  'Anestesiología',
  'Cardiología',
  'Cirugía General',
  'Cirugía Plástica',
  'Dermatología',
  'Endocrinología',
  'Gastroenterología',
  'Geriatría',
  'Ginecología y Obstetricia',
  'Hematología',
  'Infectología',
  'Medicina de Emergencias y Desastres',
  'Medicina Familiar y Comunitaria',
  'Medicina Física y Rehabilitación',
  'Medicina Intensiva',
  'Medicina Interna',
  'Medicina Ocupacional y del Medio Ambiente',
  'Nefrología',
  'Neumología',
  'Neurocirugía',
  'Neurología',
  'Oftalmología',
  'Oncología Médica',
  'Ortopedia y Traumatología',
  'Otorrinolaringología',
  'Patología Clínica',
  'Pediatría',
  'Psiquiatría',
  'Radiología',
  'Reumatología',
  'Urología',
  'Otra',
];

export const FORM_INICIAL: FormResidente = {
  nombres: '',
  dni: '',
  edad: '',
  anio: '',
  universidad: '',
  especialidad: '',
  especialidadOtra: '',
};
