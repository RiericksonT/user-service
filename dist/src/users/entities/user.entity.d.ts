import { Gender } from '../../../generated/prisma/enums.js';
import { AddressEntity } from '../../addresses/entities/address.entity.js';
import { RoleEntity } from '../../auth/entities/role.entity.js';
export declare class UserEntity {
    id: string;
    fullName: string;
    email: string;
    cpf: string;
    phoneNumber: string | null;
    birthDate: Date | null;
    gender: Gender | null;
    isActive: boolean;
    isBlocked: boolean;
    lastLoginAt: Date | null;
    emailVerifiedAt: Date | null;
    passwordChangedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    passwordHash: string;
    failedLoginAttempts: number;
    lockedUntil: Date | null;
    deletedAt: Date | null;
    roles?: RoleEntity[];
    addresses?: AddressEntity[];
    constructor(partial: Record<string, unknown>);
}
