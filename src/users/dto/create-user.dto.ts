import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Gender } from '../../../generated/prisma/enums.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  fullName: string;

  @IsEmail({}, { message: 'E-mail inválido' })
  email: string;

  @IsString()
  @Matches(/^\d{11}$/, { message: 'CPF deve conter exatamente 11 dígitos numéricos' })
  cpf: string;

  @IsString()
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  @MaxLength(128)
  password: string;

  @IsDateString({}, { message: 'birthDate deve ser uma data válida (YYYY-MM-DD)' })
  birthDate: string;

  @IsString()
  @Matches(/^\+?[\d\s\-()]{7,20}$/, { message: 'Número de telefone inválido' })
  phoneNumber: string;

  @IsEnum(Gender, { message: `gender deve ser: ${Object.values(Gender).join(', ')}` })
  gender: Gender;
}
