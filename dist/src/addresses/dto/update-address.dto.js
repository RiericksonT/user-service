var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsBoolean, IsEnum, IsOptional, IsString, Length, Matches, MaxLength, } from 'class-validator';
import { AddressType } from '../../../generated/prisma/enums.js';
export class UpdateAddressDto {
    street;
    number;
    complement;
    neighborhood;
    city;
    state;
    zipCode;
    country;
    reference;
    type;
    isDefault;
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "street", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(20),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "number", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "complement", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "neighborhood", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "city", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Length(2, 2, { message: 'state deve ser a sigla do estado com 2 letras (ex: SP)' }),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "state", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Matches(/^\d{8}$/, { message: 'zipCode deve conter exatamente 8 dígitos numéricos' }),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "zipCode", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Length(2, 2, { message: 'country deve ser o código ISO com 2 letras (ex: BR)' }),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "country", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "reference", void 0);
__decorate([
    IsOptional(),
    IsEnum(AddressType, { message: `type deve ser: ${Object.values(AddressType).join(', ')}` }),
    __metadata("design:type", String)
], UpdateAddressDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAddressDto.prototype, "isDefault", void 0);
//# sourceMappingURL=update-address.dto.js.map