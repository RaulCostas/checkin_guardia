import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { AnioResidencia } from '../entities/checkin-guardia.entity';

export class CreateCheckinDto {
  @IsString()
  @IsNotEmpty({ message: 'Los nombres y apellidos son obligatorios.' })
  @MaxLength(200)
  nombresApellidos: string;

  @IsString()
  @Length(8, 8, { message: 'El DNI debe tener exactamente 8 dígitos.' })
  @Matches(/^\d{8}$/, { message: 'El DNI solo debe contener 8 dígitos numéricos.' })
  dni: string;

  @Type(() => Number)
  @IsInt()
  @Min(20, { message: 'La edad mínima es 20 años.' })
  @Max(75, { message: 'La edad máxima es 75 años.' })
  edad: number;

  @IsString()
  @IsIn(['R1', 'R2', 'R3', 'R4'], {
    message: 'El año de residentado debe ser R1, R2, R3 o R4.',
  })
  anioResidencia: AnioResidencia;

  @IsString()
  @IsNotEmpty({ message: 'La universidad es obligatoria.' })
  @MaxLength(200)
  universidad: string;

  @IsString()
  @IsNotEmpty({ message: 'La especialidad es obligatoria.' })
  @MaxLength(150)
  especialidad: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  duracionSeg?: number;

  // --- Nivel 1: PSS-4 (0..4) ---
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  pss1: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  pss2: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  pss3: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  pss4: number;

  // --- Nivel 2: GAD-2 (0..3) ---
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  gad1: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  gad2: number;

  // --- Nivel 3: PHQ-2 + ítem 9 (0..3) ---
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  phq1: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  phq2: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  phq9: number;

  // --- Nivel 4: MBI-2 (0..6) ---
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(6)
  mbiAe: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(6)
  mbiDp: number;

  // --- Nivel 5: AUDIT-C (0..4) + SUST_1 (0..3) ---
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  auditc1: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  auditc2: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4)
  auditc3: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  sust1: number;
}
