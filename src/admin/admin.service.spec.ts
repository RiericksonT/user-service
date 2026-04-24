import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { UsersRepository } from '../users/repositories/users.repository.js';
import { AuthRepository } from '../auth/repositories/auth.repository.js';
import type { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import type { ChangeRoleDto } from './dto/change-role.dto.js';

// ─── Mock data ───────────────────────────────────────────────────────────────

const now = new Date('2024-01-01');

const mockUser = {
  id: 'user-1',
  fullName: 'João Silva',
  email: 'joao@example.com',
  cpf: '12345678901',
  passwordHash: 'hashed_password',
  phoneNumber: null,
  birthDate: null,
  gender: null,
  isActive: true,
  isBlocked: false,
  failedLoginAttempts: 0,
  lockedUntil: null,
  lastLoginAt: null,
  emailVerifiedAt: null,
  passwordChangedAt: null,
  deletedAt: null,
  createdAt: now,
  updatedAt: now,
  roles: [],
  addresses: [],
};

const mockRole = {
  id: 'role-1',
  name: 'USER',
  description: null,
  createdAt: now,
  updatedAt: now,
};

// ─── Suite ───────────────────────────────────────────────────────────────────

describe('AdminService', () => {
  let service: AdminService;
  let usersRepo: jest.Mocked<UsersRepository>;
  let authRepo: jest.Mocked<AuthRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: UsersRepository,
          useValue: {
            findById: jest.fn(),
            findMany: jest.fn(),
            setBlocked: jest.fn(),
            assignRole: jest.fn(),
          },
        },
        {
          provide: AuthRepository,
          useValue: {
            findRoleById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(AdminService);
    usersRepo = module.get(UsersRepository);
    authRepo = module.get(AuthRepository);
  });

  // ─── listUsers ───────────────────────────────────────────────────────────

  describe('listUsers', () => {
    it('retorna página de usuários com metadados de paginação', async () => {
      const query: ListUsersQueryDto = { page: 1, limit: 10 };
      usersRepo.findMany.mockResolvedValue({
        users: [mockUser],
        total: 1,
        page: 1,
        limit: 10,
      } as never);

      const result = await service.listUsers(query);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('calcula totalPages corretamente', async () => {
      const query: ListUsersQueryDto = { page: 1, limit: 10 };
      usersRepo.findMany.mockResolvedValue({
        users: Array(10).fill(mockUser),
        total: 25,
        page: 1,
        limit: 10,
      } as never);

      const result = await service.listUsers(query);

      expect(result.totalPages).toBe(3); // ceil(25/10)
    });
  });

  // ─── blockUser ───────────────────────────────────────────────────────────

  describe('blockUser', () => {
    it('lança NotFoundException quando usuário não existe', async () => {
      usersRepo.findById.mockResolvedValue(null);

      await expect(service.blockUser('nao-existe')).rejects.toThrow(NotFoundException);
    });

    it('chama setBlocked(true) quando usuário existe', async () => {
      usersRepo.findById.mockResolvedValue(mockUser);
      usersRepo.setBlocked.mockResolvedValue(undefined as never);

      await service.blockUser('user-1');

      expect(usersRepo.setBlocked).toHaveBeenCalledWith('user-1', true);
    });
  });

  // ─── unblockUser ─────────────────────────────────────────────────────────

  describe('unblockUser', () => {
    it('lança NotFoundException quando usuário não existe', async () => {
      usersRepo.findById.mockResolvedValue(null);

      await expect(service.unblockUser('nao-existe')).rejects.toThrow(NotFoundException);
    });

    it('chama setBlocked(false) quando usuário existe', async () => {
      usersRepo.findById.mockResolvedValue(mockUser);
      usersRepo.setBlocked.mockResolvedValue(undefined as never);

      await service.unblockUser('user-1');

      expect(usersRepo.setBlocked).toHaveBeenCalledWith('user-1', false);
    });
  });

  // ─── changeRole ──────────────────────────────────────────────────────────

  describe('changeRole', () => {
    const dto: ChangeRoleDto = { roleId: 'role-1' };

    it('lança NotFoundException quando usuário não existe', async () => {
      usersRepo.findById.mockResolvedValue(null);

      await expect(service.changeRole('nao-existe', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('lança NotFoundException quando role não existe', async () => {
      usersRepo.findById.mockResolvedValue(mockUser);
      authRepo.findRoleById.mockResolvedValue(null);

      await expect(service.changeRole('user-1', dto)).rejects.toThrow(NotFoundException);
      await expect(service.changeRole('user-1', dto)).rejects.toThrow('Role não encontrada');
    });

    it('atribui a role ao usuário quando ambos existem', async () => {
      usersRepo.findById.mockResolvedValue(mockUser);
      authRepo.findRoleById.mockResolvedValue(mockRole as never);
      usersRepo.assignRole.mockResolvedValue(undefined as never);

      await service.changeRole('user-1', dto);

      expect(usersRepo.assignRole).toHaveBeenCalledWith('user-1', 'role-1');
    });
  });
});
