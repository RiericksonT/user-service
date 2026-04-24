var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsString, Matches, MaxLength, MinLength, } from 'class-validator';
import { Gender } from '../../../generated/prisma/enums.js';
export class CreateUserDto {
    fullName;
    email;
    cpf;
    password;
    birthDate;
    phoneNumber;
    gender;
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(255),
    __metadata("design:type", String)
], CreateUserDto.prototype, "fullName", void 0);
__decorate([
    IsEmail({}, { message: 'E-mail inválido' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "email", void 0);
__decorate([
    IsString(),
    Matches(/^\d{11}$/, { message: 'CPF deve conter exatamente 11 dígitos numéricos' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "cpf", void 0);
__decorate([
    IsString(),
    MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' }),
    MaxLength(128),
    __metadata("design:type", String)
], CreateUserDto.prototype, "password", void 0);
__decorate([
    IsDateString({}, { message: 'birthDate deve ser uma data válida (YYYY-MM-DD)' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "birthDate", void 0);
__decorate([
    IsString(),
    Matches(/^\+?[\d\s\-()]{7,20}$/, { message: 'Número de telefone inválido' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "phoneNumber", void 0);
__decorate([
    IsEnum(Gender, { message: `gender deve ser: ${Object.values(Gender).join(', ')}` }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "gender", void 0);
//# sourceMappingURL=create-user.dto.js.map