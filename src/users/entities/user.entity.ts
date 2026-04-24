import { Exclude, Expose, Type } from 'class-transformer';
import { Gender } from '../../../generated/prisma/enums.js';
import { AddressEntity } from '../../addresses/entities/address.entity.js';
import { RoleEntity } from '../../auth/entities/role.entity.js';

// Tipo que reflete o retorno do Prisma quando `roles: { include: { role: true } }` é usado
type UserRoleWithRole = {
  role: {
    id: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
};

@Exclude()
export class UserEntity {
  @Expose()
  id!: string;

  @Expose()
  fullName!: string;

  @Expose()
  email!: string;

  @Expose()
  cpf!: string;

  @Expose()
  phoneNumber!: string | null;

  @Expose()
  birthDate!: Date | null;

  @Expose()
  gender!: Gender | null;

  @Expose()
  isActive!: boolean;

  @Expose()
  isBlocked!: boolean;

  @Expose()
  lastLoginAt!: Date | null;

  @Expose()
  emailVerifiedAt!: Date | null;

  @Expose()
  passwordChangedAt!: Date | null;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;

  // Campos sensíveis — excluídos por padrão pelo @Exclude() na classe
  passwordHash!: string;
  failedLoginAttempts!: number;
  lockedUntil!: Date | null;
  deletedAt!: Date | null;

  // Relações (opcionais — só presentes quando incluídas na query)
  @Expose()
  @Type(() => RoleEntity)
  roles?: RoleEntity[];

  @Expose()
  @Type(() => AddressEntity)
  addresses?: AddressEntity[];

  constructor(partial: Record<string, unknown>) {
    Object.assign(this, partial);

    // O Prisma retorna roles como UserRole[] com { role: Role } aninhado.
    // Aqui normalizamos para RoleEntity[] diretamente.
    if (Array.isArray(partial['roles'])) {
      const raw = partial['roles'] as (UserRoleWithRole | RoleEntity)[];
      this.roles = raw.map((item) => {
        const roleData = 'role' in item ? item.role : item;
        return new RoleEntity(roleData as unknown as Record<string, unknown>);
      });
    }

    if (Array.isArray(partial['addresses'])) {
      this.addresses = (partial['addresses'] as Record<string, unknown>[]).map(
        (a) => new AddressEntity(a),
      );
    }
  }
}
