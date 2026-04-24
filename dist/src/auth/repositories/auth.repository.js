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
let AuthRepository = class AuthRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createRefreshToken(data) {
        return this.prisma.refreshToken.create({ data });
    }
    async findRefreshToken(tokenHash) {
        return this.prisma.refreshToken.findFirst({
            where: {
                tokenHash,
                revokedAt: null,
                expiresAt: { gt: new Date() },
            },
            include: { user: true },
        });
    }
    async revokeRefreshToken(id) {
        return this.prisma.refreshToken.update({
            where: { id },
            data: { revokedAt: new Date() },
        });
    }
    async revokeAllUserRefreshTokens(userId) {
        return this.prisma.refreshToken.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
    async findRoleByName(name) {
        return this.prisma.role.findUnique({ where: { name } });
    }
    async findRoleById(id) {
        return this.prisma.role.findUnique({ where: { id } });
    }
};
AuthRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], AuthRepository);
export { AuthRepository };
//# sourceMappingURL=auth.repository.js.map