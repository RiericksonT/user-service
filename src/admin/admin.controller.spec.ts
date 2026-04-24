import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

describe('AdminController', () => {
  let controller: AdminController;
  let service: jest.Mocked<AdminService>;

  const mockPaginated = {
    data: [],
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        {
          provide: AdminService,
          useValue: {
            listUsers: jest.fn(),
            blockUser: jest.fn(),
            unblockUser: jest.fn(),
            changeRole: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(AdminController);
    service = module.get(AdminService);
  });

  // ─── listUsers ───────────────────────────────────────────────────────────

  describe('listUsers', () => {
    it('delega ao AdminService.listUsers e retorna resultado paginado', async () => {
      service.listUsers.mockResolvedValue(mockPaginated);

      const query = { page: 1, limit: 20 };
      const result = await controller.listUsers(query);

      expect(service.listUsers).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockPaginated);
    });
  });

  // ─── blockUser ───────────────────────────────────────────────────────────

  describe('blockUser', () => {
    it('delega ao AdminService.blockUser', async () => {
      service.blockUser.mockResolvedValue(undefined);

      await controller.blockUser('user-1');

      expect(service.blockUser).toHaveBeenCalledWith('user-1');
    });
  });

  // ─── unblockUser ─────────────────────────────────────────────────────────

  describe('unblockUser', () => {
    it('delega ao AdminService.unblockUser', async () => {
      service.unblockUser.mockResolvedValue(undefined);

      await controller.unblockUser('user-1');

      expect(service.unblockUser).toHaveBeenCalledWith('user-1');
    });
  });

  // ─── changeRole ──────────────────────────────────────────────────────────

  describe('changeRole', () => {
    it('delega ao AdminService.changeRole', async () => {
      service.changeRole.mockResolvedValue(undefined);

      await controller.changeRole('user-1', { roleId: 'role-uuid' });

      expect(service.changeRole).toHaveBeenCalledWith('user-1', { roleId: 'role-uuid' });
    });
  });
});
