/* eslint-disable @typescript-eslint/unbound-method */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  let service: jest.Mocked<UsersService>;

  const mockUser = {
    id: 'user-1',
    email: 'a@a.com',
    fullName: 'Test',
  } as never;
  const currentUser = { id: 'user-1', email: 'a@a.com', roles: [] };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(UsersController);
    service = module.get(UsersService);
  });

  // ─── create ──────────────────────────────────────────────────────────────

  describe('create', () => {
    it('delega ao UsersService.create', async () => {
      service.create.mockResolvedValue(mockUser);

      const dto = {
        fullName: 'Test',
        email: 'a@a.com',
        cpf: '12345678901',
        password: '12345678',
      };
      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockUser);
    });
  });

  // ─── findOne ─────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('delega ao UsersService.findOne', async () => {
      service.findOne.mockResolvedValue(mockUser);

      const result = await controller.findOne('user-1');

      expect(service.findOne).toHaveBeenCalledWith('user-1');
      expect(result).toEqual(mockUser);
    });
  });

  // ─── update ──────────────────────────────────────────────────────────────

  describe('update', () => {
    it('delega ao UsersService.update quando usuário é o dono', async () => {
      service.update.mockResolvedValue({
        ...mockUser,
        fullName: 'Novo Nome',
      } as never);

      const result = await controller.update(
        'user-1',
        { fullName: 'Novo Nome' },
        currentUser,
      );

      expect(service.update).toHaveBeenCalledWith('user-1', {
        fullName: 'Novo Nome',
      });
      expect(result).toMatchObject({ fullName: 'Novo Nome' });
    });

    it('lança ForbiddenException quando usuário tenta editar outro usuário', () => {
      expect(() =>
        controller.update('outro-user', { fullName: 'X' }, currentUser),
      ).toThrow(ForbiddenException);
      expect(service.update).not.toHaveBeenCalled();
    });
  });

  // ─── remove ──────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('delega ao UsersService.remove quando usuário é o dono', () => {
      service.remove.mockResolvedValue(undefined);

      controller.remove('user-1', currentUser);

      expect(service.remove).toHaveBeenCalledWith('user-1');
    });

    it('lança ForbiddenException quando usuário tenta deletar outro usuário', () => {
      expect(() => controller.remove('outro-user', currentUser)).toThrow(
        ForbiddenException,
      );
      expect(service.remove).not.toHaveBeenCalled();
    });
  });
});
