var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Exclude, Expose } from 'class-transformer';
import { AddressType } from '../../../generated/prisma/enums.js';
let AddressEntity = class AddressEntity {
    id;
    userId;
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
    createdAt;
    updatedAt;
    constructor(partial) {
        Object.assign(this, partial);
    }
};
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "id", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "userId", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "street", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "number", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], AddressEntity.prototype, "complement", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "neighborhood", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "city", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "state", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "zipCode", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "country", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], AddressEntity.prototype, "reference", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], AddressEntity.prototype, "type", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Boolean)
], AddressEntity.prototype, "isDefault", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Date)
], AddressEntity.prototype, "createdAt", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Date)
], AddressEntity.prototype, "updatedAt", void 0);
AddressEntity = __decorate([
    Exclude(),
    __metadata("design:paramtypes", [Object])
], AddressEntity);
export { AddressEntity };
//# sourceMappingURL=address.entity.js.map