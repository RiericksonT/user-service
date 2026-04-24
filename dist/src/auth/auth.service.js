var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { AuthRepository } from './repositories/auth.repository.js';
import { UsersRepository } from '../users/repositories/users.repository.js';
import { UserEntity } from '../users/entities/user.entity.js';
function hashToken(token) {
    return createHash('sha256').update(token).digest('hex');
}
let AuthService = class AuthService {
    authRepository;
    usersRepository;
    jwtService;
    constructor(authRepository, usersRepository, jwtService) {
        this.authRepository = authRepository;
        this.usersRepository = usersRepository;
        this.jwtService = jwtService;
    }
    async login(dto, meta) {
        const user = await this.usersRepository.findByEmail(dto.email);
        if (!user) {
            throw new UnauthorizedException('Credenciais inválidas');
        }
        if (user.isBlocked) {
            throw new UnauthorizedException('Usuário bloqueado');
        }
        if (user.lockedUntil && user.lockedUntil > new Date()) {
            throw new UnauthorizedException(`Conta bloqueada temporariamente até ${user.lockedUntil.toISOString()}`);
        }
        const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!passwordValid) {
            await this.usersRepository.incrementFailedLoginAttempts(user.id);
            const updated = await this.usersRepository.findById(user.id);
            if (updated && updated.failedLoginAttempts >= 5) {
                const lockUntil = new Date(Date.now() + 15 * 60 * 1000);
                await this.usersRepository.lockUser(user.id, lockUntil);
            }
            throw new UnauthorizedException('Credenciais inválidas');
        }
        await this.usersRepository.resetFailedLoginAttempts(user.id);
        await this.usersRepository.updateLastLogin(user.id);
        const fullUser = await this.usersRepository.findById(user.id);
        const roles = fullUser?.roles.map((ur) => ur.role.name) ?? [];
        const tokens = await this.generateTokens({ sub: user.id, email: user.email, roles }, meta);
        return tokens;
    }
    async refresh(rawToken, meta) {
        const tokenHash = hashToken(rawToken);
        const stored = await this.authRepository.findRefreshToken(tokenHash);
        if (!stored) {
            throw new UnauthorizedException('Refresh token inválido ou expirado');
        }
        await this.authRepository.revokeRefreshToken(stored.id);
        const user = stored.user;
        const fullUser = await this.usersRepository.findById(user.id);
        const roles = fullUser?.roles.map((ur) => ur.role.name) ?? [];
        return this.generateTokens({ sub: user.id, email: user.email, roles }, meta);
    }
    async me(userId) {
        const user = await this.usersRepository.findById(userId);
        if (!user)
            throw new NotFoundException('Usuário não encontrado');
        return new UserEntity(user);
    }
    async verifyEmail(rawToken) {
        const tokenHash = hashToken(rawToken);
        const user = await this.usersRepository.findByEmailVerificationToken(tokenHash);
        if (!user) {
            throw new BadRequestException('Token de verificação inválido ou expirado');
        }
        await this.usersRepository.clearEmailVerificationToken(user.id);
        return { message: 'E-mail verificado com sucesso' };
    }
    async generateTokens(payload, meta) {
        const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
        const refreshToken = this.jwtService.sign({ sub: payload.sub }, { expiresIn: '7d' });
        const tokenHash = hashToken(refreshToken);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.authRepository.createRefreshToken({
            userId: payload.sub,
            tokenHash,
            expiresAt,
            userAgent: meta.userAgent,
            ipAddress: meta.ipAddress,
        });
        return { accessToken, refreshToken };
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [AuthRepository,
        UsersRepository,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map