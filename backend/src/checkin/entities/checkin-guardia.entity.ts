import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type NivelRiesgo = 'Bajo' | 'Moderado' | 'Alto';
export type AnioResidencia = 'R1' | 'R2' | 'R3' | 'R4';

@Entity({ name: 'checkin_guardia' })
export class CheckinGuardia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // --- Datos del residente ---
  @Column({ name: 'nombres_apellidos', type: 'varchar', length: 200 })
  nombresApellidos: string;

  @Column({ name: 'dni', type: 'varchar', length: 8 })
  dni: string;

  @Column({ name: 'edad', type: 'smallint' })
  edad: number;

  @Column({ name: 'anio_residencia', type: 'varchar', length: 4 })
  anioResidencia: AnioResidencia;

  @Column({ name: 'universidad', type: 'varchar', length: 200 })
  universidad: string;

  @Column({ name: 'especialidad', type: 'varchar', length: 150 })
  especialidad: string;

  @Column({ name: 'duracion_seg', type: 'integer', default: 0 })
  duracionSeg: number;

  // --- Respuestas ítem por ítem (15 preguntas) ---
  // Nivel 1: PSS-4 (0..4)
  @Column({ name: 'pss_1', type: 'smallint' })
  pss1: number;

  @Column({ name: 'pss_2', type: 'smallint' })
  pss2: number;

  @Column({ name: 'pss_3', type: 'smallint' })
  pss3: number;

  @Column({ name: 'pss_4', type: 'smallint' })
  pss4: number;

  // Nivel 2: GAD-2 (0..3)
  @Column({ name: 'gad_1', type: 'smallint' })
  gad1: number;

  @Column({ name: 'gad_2', type: 'smallint' })
  gad2: number;

  // Nivel 3: PHQ-2 + ítem 9 del PHQ-9 (0..3)
  @Column({ name: 'phq_1', type: 'smallint' })
  phq1: number;

  @Column({ name: 'phq_2', type: 'smallint' })
  phq2: number;

  @Column({ name: 'phq_9', type: 'smallint' })
  phq9: number;

  // Nivel 4: MBI-2 ítems únicos (0..6)
  @Column({ name: 'mbi_ae', type: 'smallint' })
  mbiAe: number;

  @Column({ name: 'mbi_dp', type: 'smallint' })
  mbiDp: number;

  // Nivel 5: AUDIT-C (0..4) + automedicación/sustancias (0..3)
  @Column({ name: 'auditc_1', type: 'smallint' })
  auditc1: number;

  @Column({ name: 'auditc_2', type: 'smallint', default: 0 })
  auditc2: number;

  @Column({ name: 'auditc_3', type: 'smallint', default: 0 })
  auditc3: number;

  @Column({ name: 'sust_1', type: 'smallint' })
  sust1: number;

  // --- Puntajes y riesgos calculados ---
  @Column({ name: 'puntaje_estres', type: 'smallint' })
  puntajeEstres: number;

  @Column({ name: 'riesgo_estres', type: 'varchar', length: 20 })
  riesgoEstres: NivelRiesgo;

  @Column({ name: 'puntaje_ansiedad', type: 'smallint' })
  puntajeAnsiedad: number;

  @Column({ name: 'riesgo_ansiedad', type: 'varchar', length: 20 })
  riesgoAnsiedad: NivelRiesgo;

  @Column({ name: 'puntaje_depresion', type: 'smallint' })
  puntajeDepresion: number;

  @Column({ name: 'riesgo_depresion', type: 'varchar', length: 20 })
  riesgoDepresion: NivelRiesgo;

  @Column({ name: 'alerta_riesgo_suicida', type: 'boolean', default: false })
  alertaRiesgoSuicida: boolean;

  @Column({ name: 'riesgo_animo', type: 'varchar', length: 20 })
  riesgoAnimo: NivelRiesgo;

  @Column({ name: 'puntaje_burnout', type: 'smallint' })
  puntajeBurnout: number;

  @Column({ name: 'riesgo_burnout', type: 'varchar', length: 20 })
  riesgoBurnout: NivelRiesgo;

  @Column({ name: 'puntaje_consumo', type: 'smallint' })
  puntajeConsumo: number;

  @Column({ name: 'riesgo_consumo', type: 'varchar', length: 20 })
  riesgoConsumo: NivelRiesgo;

  @Column({ name: 'alerta_critica', type: 'boolean', default: false })
  alertaCritica: boolean;

  @Column({ name: 'prioridad_clinica', type: 'varchar', length: 60 })
  prioridadClinica: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
