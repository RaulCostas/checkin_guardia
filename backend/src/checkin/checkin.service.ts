import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { CheckinGuardia } from './entities/checkin-guardia.entity';
import { calcularResultadosClinicos } from './scoring.util';

@Injectable()
export class CheckinService {
  constructor(
    @InjectRepository(CheckinGuardia)
    private readonly checkinRepository: Repository<CheckinGuardia>,
  ) {}

  async create(dto: CreateCheckinDto): Promise<CheckinGuardia> {
    const calculos = calcularResultadosClinicos({
      pss1: dto.pss1,
      pss2: dto.pss2,
      pss3: dto.pss3,
      pss4: dto.pss4,
      gad1: dto.gad1,
      gad2: dto.gad2,
      phq1: dto.phq1,
      phq2: dto.phq2,
      phq9: dto.phq9,
      mbiAe: dto.mbiAe,
      mbiDp: dto.mbiDp,
      auditc1: dto.auditc1,
      auditc2: dto.auditc2,
      auditc3: dto.auditc3,
      sust1: dto.sust1,
    });

    const entity = this.checkinRepository.create({
      nombresApellidos: dto.nombresApellidos.trim().replace(/\s+/g, ' '),
      dni: dto.dni.trim(),
      edad: dto.edad,
      anioResidencia: dto.anioResidencia,
      universidad: dto.universidad.trim(),
      especialidad: dto.especialidad.trim(),
      duracionSeg: dto.duracionSeg ?? 0,
      pss1: dto.pss1,
      pss2: dto.pss2,
      pss3: dto.pss3,
      pss4: dto.pss4,
      gad1: dto.gad1,
      gad2: dto.gad2,
      phq1: dto.phq1,
      phq2: dto.phq2,
      phq9: dto.phq9,
      mbiAe: dto.mbiAe,
      mbiDp: dto.mbiDp,
      auditc1: dto.auditc1,
      auditc2: calculos.auditc2Efectivo,
      auditc3: calculos.auditc3Efectivo,
      sust1: dto.sust1,
      puntajeEstres: calculos.puntajeEstres,
      riesgoEstres: calculos.riesgoEstres,
      puntajeAnsiedad: calculos.puntajeAnsiedad,
      riesgoAnsiedad: calculos.riesgoAnsiedad,
      puntajeDepresion: calculos.puntajeDepresion,
      riesgoDepresion: calculos.riesgoDepresion,
      alertaRiesgoSuicida: calculos.alertaRiesgoSuicida,
      riesgoAnimo: calculos.riesgoAnimo,
      puntajeBurnout: calculos.puntajeBurnout,
      riesgoBurnout: calculos.riesgoBurnout,
      puntajeConsumo: calculos.puntajeConsumo,
      riesgoConsumo: calculos.riesgoConsumo,
      alertaCritica: calculos.alertaCritica,
      prioridadClinica: calculos.prioridadClinica,
    });

    return this.checkinRepository.save(entity);
  }

  async findAll(): Promise<CheckinGuardia[]> {
    return this.checkinRepository.find({
      order: { createdAt: 'DESC' },
    });
  }
}
