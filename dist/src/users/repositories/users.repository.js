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
let UsersRepository = class UsersRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const { password: _, birthDate, ...rest } = data;
        return this.prisma.user.create({
            data: {
                ...rest,
                birthDate: new Date(birthDate),
            },
        });
    }
    async findById(id) {
        return this.prisma.user.findUnique({
            where: { id, deletedAt: null },
            include: {
                roles: { include: { role: true } },
                addresses: true,
            },
        });
    }
    async findByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email, deletedAt: null },
        });
    }
    async findByCpf(cpf) {
        return this.prisma.user.findUnique({
            where: { cpf, deletedAt: null },
        });
    }
    async findByEmailVerificationToken(tokenHash) {
        return this.prisma.user.findFirst({
            where: {
                emailVerificationToken: tokenHash,
                emailVerifiedAt: null,
                emailVerificationExpiresAt: { gt: new Date() },
            },
        });
    }
    async setEmailVerificationToken(id, tokenHash, expiresAt) {
        return this.prisma.user.update({
            where: { id },
            data: {
                emailVerificationToken: tokenHash,
                emailVerificationExpiresAt: expiresAt,
            },
        });
    }
    async clearEmailVerificationToken(id) {
        return this.prisma.user.update({
            where: { id },
            data: {
                emailVerificationToken: null,
                emailVerificationExpiresAt: null,
                emailVerifiedAt: new Date(),
            },
        });
    }
    async update(id, data) {
        return this.prisma.user.update({
            where: { id },
            data,
        });
    }
    async softDelete(id) {
        return this.prisma.user.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async updateLastLogin(id) {
        return this.prisma.user.update({
            where: { id },
            data: { lastLoginAt: new Date() },
        });
    }
    async incrementFailedLoginAttempts(id) {
        return this.prisma.user.update({
            where: { id },
            data: { failedLoginAttempts: { increment: 1 } },
        });
    }
    async resetFailedLoginAttempts(id) {
        return this.prisma.user.update({
            where: { id },
            data: { failedLoginAttempts: 0, lockedUntil: null },
        });
    }
    async lockUser(id, until) {
        return this.prisma.user.update({
            where: { id },
            data: { lockedUntil: until },
        });
    }
    async setEmailVerified(id) {
        return this.prisma.user.update({
            where: { id },
            data: { emailVerifiedAt: new Date() },
        });
    }
    async updatePasswordHash(id, passwordHash) {
        return this.prisma.user.update({
            where: { id },
            data: { passwordHash, passwordChangedAt: new Date() },
        });
    }
    async findMany(query) {
        const { page = 1, limit = 20, search, isActive, isBlocked } = query;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
            ...(isActive !== undefined && { isActive }),
            ...(isBlocked !== undefined && { isBlocked }),
            ...(search && {
                OR: [
                    { fullName: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { cpf: { contains: search } },
                ],
            }),
        };
        const [users, total] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { roles: { include: { role: true } } },
            }),
            this.prisma.user.count({ where }),
        ]);
        return { users, total, page, limit };
    }
    async setBlocked(id, isBlocked) {
        return this.prisma.user.update({
            where: { id },
            data: { isBlocked },
        });
    }
    async assignRole(userId, roleId) {
        return this.prisma.userRole.upsert({
            where: { userId_roleId: { userId, roleId } },
            create: { userId, roleId },
            update: {},
        });
    }
    async removeRole(userId, roleId) {
        return this.prisma.userRole.delete({
            where: { userId_roleId: { userId, roleId } },
        });
    }
};
UsersRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], UsersRepository);
export { UsersRepository };
//# sourceMappingURL=users.repository.js.map