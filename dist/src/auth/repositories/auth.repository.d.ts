import { PrismaService } from '../../prisma/prisma.service.js';
export declare class AuthRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createRefreshToken(data: {
        userId: string;
        tokenHash: string;
        expiresAt: Date;
        userAgent?: string;
        ipAddress?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        tokenHash: string;
        expiresAt: Date;
        revokedAt: Date | null;
        userAgent: string | null;
        ipAddress: string | null;
    }>;
    findRefreshToken(tokenHash: string): Promise<({
        user: {
            id: string;
            cpf: string;
            email: string;
            fullName: string;
            birthDate: Date;
            phoneNumber: string;
            gender: import("../../../generated/prisma/enums.js").Gender;
            isActive: boolean;
            isBlocked: boolean;
            lastLoginAt: Date | null;
            emailVerifiedAt: Date | null;
            emailVerificationToken: string | null;
            emailVerificationExpiresAt: Date | null;
            passwordHash: string;
            failedLoginAttempts: number;
            lockedUntil: Date | null;
            passwordChangedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        tokenHash: string;
        expiresAt: Date;
        revokedAt: Date | null;
        userAgent: string | null;
        ipAddress: string | null;
    }) | null>;
    revokeRefreshToken(id: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        tokenHash: string;
        expiresAt: Date;
        revokedAt: Date | null;
        userAgent: string | null;
        ipAddress: string | null;
    }>;
    revokeAllUserRefreshTokens(userId: string): Promise<import("../../../generated/prisma/internal/prismaNamespace.js").BatchPayload>;
    findRoleByName(name: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
    } | null>;
    findRoleById(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
    } | null>;
}
