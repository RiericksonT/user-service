import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { LoginDto } from './dto/login.dto.js';
import { AuthRepository } from './repositories/auth.repository.js';
import { UsersRepository } from '../users/repositories/users.repository.js';
import { UserEntity } from '../users/entities/user.entity.js';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    dto: LoginDto,
    meta: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthTokens> {
    const user = await this.usersRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (user.isBlocked) {
      throw new UnauthorizedException('Usuário bloqueado');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException(
        `Conta bloqueada temporariamente até ${user.lockedUntil.toISOString()}`,
      );
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordValid) {
      await this.usersRepository.incrementFailedLoginAttempts(user.id);

      // Bloqueia a conta por 15 minutos após 5 tentativas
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

    const tokens = await this.generateTokens(
      { sub: user.id, email: user.email, roles },
      meta,
    );

    return tokens;
  }

  async refresh(
    rawToken: string,
    meta: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthTokens> {
    const tokenHash = hashToken(rawToken);
    const stored = await this.authRepository.findRefreshToken(tokenHash);

    if (!stored) {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    // Rotação: revoga o token atual e emite um novo par
    await this.authRepository.revokeRefreshToken(stored.id);

    const user = stored.user;
    const fullUser = await this.usersRepository.findById(user.id);
    const roles = fullUser?.roles.map((ur) => ur.role.name) ?? [];

    return this.generateTokens(
      { sub: user.id, email: user.email, roles },
      meta,
    );
  }

  async me(userId: string): Promise<UserEntity> {
    const user = await this.usersRepository.findById(userId);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return new UserEntity(user);
  }

  async verifyEmail(rawToken: string): Promise<{ message: string }> {
    const tokenHash = hashToken(rawToken);
    const user =
      await this.usersRepository.findByEmailVerificationToken(tokenHash);

    if (!user) {
      throw new BadRequestException(
        'Token de verificação inválido ou expirado',
      );
    }

    await this.usersRepository.clearEmailVerificationToken(user.id);
    return { message: 'E-mail verificado com sucesso' };
  }

  // ─── Helpers privados ────────────────────────────────────────────────────

  private async generateTokens(
    payload: JwtPayload,
    meta: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthTokens> {
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(
      { sub: payload.sub },
      { expiresIn: '7d' },
    );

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
}
