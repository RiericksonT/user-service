var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsDateString, IsEnum, IsOptional, IsString, Matches, MaxLength, } from 'class-validator';
import { Gender } from '../../../generated/prisma/enums.js';
export class UpdateUserDto {
    fullName;
    phoneNumber;
    birthDate;
    gender;
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "fullName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Matches(/^\+?[\d\s\-()]{7,20}$/, { message: 'Número de telefone inválido' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "phoneNumber", void 0);
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'birthDate deve ser uma data válida (YYYY-MM-DD)' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "birthDate", void 0);
__decorate([
    IsOptional(),
    IsEnum(Gender, { message: `gender deve ser: ${Object.values(Gender).join(', ')}` }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "gender", void 0);
//# sourceMappingURL=update-user.dto.js.map