import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { AddressType } from '../../../generated/prisma/enums.js';

export class CreateAddressDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  street: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  number: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  complement?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  neighborhood: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city: string;

  @IsString()
  @Length(2, 2, { message: 'state deve ser a sigla do estado com 2 letras (ex: SP)' })
  state: string;

  @IsString()
  @Matches(/^\d{8}$/, { message: 'zipCode deve conter exatamente 8 dígitos numéricos' })
  zipCode: string;

  @IsOptional()
  @IsString()
  @Length(2, 2, { message: 'country deve ser o código ISO com 2 letras (ex: BR)' })
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  reference?: string;

  @IsOptional()
  @IsEnum(AddressType, { message: `type deve ser: ${Object.values(AddressType).join(', ')}` })
  type?: AddressType;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
