import { Injectable, NotFoundException } from '@nestjs/common';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { ChangeRoleDto } from './dto/change-role.dto.js';
import { UsersRepository } from '../users/repositories/users.repository.js';
import { AuthRepository } from '../auth/repositories/auth.repository.js';
import { UserEntity } from '../users/entities/user.entity.js';

export interface PaginatedUsers {
  data: UserEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class AdminService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly authRepository: AuthRepository,
  ) {}

  async listUsers(query: ListUsersQueryDto): Promise<PaginatedUsers> {
    const { users, total, page, limit } =
      await this.usersRepository.findMany(query);
    return {
      data: users.map((u) => new UserEntity(u)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async blockUser(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.usersRepository.setBlocked(id, true);
  }

  async unblockUser(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.usersRepository.setBlocked(id, false);
  }

  async changeRole(id: string, dto: ChangeRoleDto): Promise<void> {
    await this.ensureExists(id);

    const role = await this.authRepository.findRoleById(dto.roleId);
    if (!role) throw new NotFoundException('Role não encontrada');

    await this.usersRepository.assignRole(id, dto.roleId);
  }

  // ─── Helper privado ──────────────────────────────────────────────────────

  private async ensureExists(id: string): Promise<void> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
  }
}
