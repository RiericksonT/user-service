var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
let AddressesRepository = class AddressesRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, data) {
        if (data.isDefault) {
            await this.prisma.address.updateMany({
                where: { userId },
                data: { isDefault: false },
            });
        }
        return this.prisma.address.create({
            data: { ...data, userId },
        });
    }
    async findAllByUser(userId) {
        return this.prisma.address.findMany({
            where: { userId },
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        });
    }
    async findOne(id, userId) {
        return this.prisma.address.findFirst({
            where: { id, userId },
        });
    }
    async update(id, userId, data) {
        if (data.isDefault) {
            await this.prisma.address.updateMany({
                where: { userId, NOT: { id } },
                data: { isDefault: false },
            });
        }
        return this.prisma.address.update({
            where: { id },
            data,
        });
    }
    async remove(id, userId) {
        return this.prisma.address.delete({
            where: { id, userId },
        });
    }
};
AddressesRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], AddressesRepository);
export { AddressesRepository };
//# sourceMappingURL=addresses.repository.js.map