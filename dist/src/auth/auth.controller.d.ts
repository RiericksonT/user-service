import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import type { RequestUser } from './strategies/jwt.strategy.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(body: LoginDto, req: Request): Promise<import("./auth.service.js").AuthTokens>;
    refresh(body: RefreshTokenDto, req: Request): Promise<import("./auth.service.js").AuthTokens>;
    me(user: RequestUser): Promise<import("../users/entities/user.entity.js").UserEntity>;
    verifyEmail(token: string): Promise<{
        message: string;
    }>;
}
