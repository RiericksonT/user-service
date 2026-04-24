var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Exclude, Expose, Type } from 'class-transformer';
import { AddressEntity } from '../../addresses/entities/address.entity.js';
import { RoleEntity } from '../../auth/entities/role.entity.js';
let UserEntity = class UserEntity {
    id;
    fullName;
    email;
    cpf;
    phoneNumber;
    birthDate;
    gender;
    isActive;
    isBlocked;
    lastLoginAt;
    emailVerifiedAt;
    passwordChangedAt;
    createdAt;
    updatedAt;
    passwordHash;
    failedLoginAttempts;
    lockedUntil;
    deletedAt;
    roles;
    addresses;
    constructor(partial) {
        Object.assign(this, partial);
        if (Array.isArray(partial['roles'])) {
            const raw = partial['roles'];
            this.roles = raw.map((item) => {
                const roleData = 'role' in item ? item.role : item;
                return new RoleEntity(roleData);
            });
        }
        if (Array.isArray(partial['addresses'])) {
            this.addresses = partial['addresses'].map((a) => new AddressEntity(a));
        }
    }
};
__decorate([
    Expose(),
    __metadata("design:type", String)
], UserEntity.prototype, "id", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], UserEntity.prototype, "fullName", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], UserEntity.prototype, "email", void 0);
__decorate([
    Expose(),
    __metadata("design:type", String)
], UserEntity.prototype, "cpf", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], UserEntity.prototype, "phoneNumber", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], UserEntity.prototype, "birthDate", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], UserEntity.prototype, "gender", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Boolean)
], UserEntity.prototype, "isActive", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Boolean)
], UserEntity.prototype, "isBlocked", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], UserEntity.prototype, "lastLoginAt", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], UserEntity.prototype, "emailVerifiedAt", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Object)
], UserEntity.prototype, "passwordChangedAt", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Date)
], UserEntity.prototype, "createdAt", void 0);
__decorate([
    Expose(),
    __metadata("design:type", Date)
], UserEntity.prototype, "updatedAt", void 0);
__decorate([
    Expose(),
    Type(() => RoleEntity),
    __metadata("design:type", Array)
], UserEntity.prototype, "roles", void 0);
__decorate([
    Expose(),
    Type(() => AddressEntity),
    __metadata("design:type", Array)
], UserEntity.prototype, "addresses", void 0);
UserEntity = __decorate([
    Exclude(),
    __metadata("design:paramtypes", [Object])
], UserEntity);
export { UserEntity };
//# sourceMappingURL=user.entity.js.map