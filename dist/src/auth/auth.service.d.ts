import { JwtService } from '@nestjs/jwt';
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
export declare class AuthService {
    private readonly authRepository;
    private readonly usersRepository;
    private readonly jwtService;
    constructor(authRepository: AuthRepository, usersRepository: UsersRepository, jwtService: JwtService);
    login(dto: LoginDto, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<AuthTokens>;
    refresh(rawToken: string, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<AuthTokens>;
    me(userId: string): Promise<UserEntity>;
    verifyEmail(rawToken: string): Promise<{
        message: string;
    }>;
    private generateTokens;
}
