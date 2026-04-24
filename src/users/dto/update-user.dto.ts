import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Gender } from '../../../generated/prisma/enums.js';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fullName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[\d\s\-()]{7,20}$/, { message: 'Número de telefone inválido' })
  phoneNumber?: string;

  @IsOptional()
  @IsDateString({}, { message: 'birthDate deve ser uma data válida (YYYY-MM-DD)' })
  birthDate?: string;

  @IsOptional()
  @IsEnum(Gender, { message: `gender deve ser: ${Object.values(Gender).join(', ')}` })
  gender?: Gender;
}
