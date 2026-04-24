import { jest } from '@jest/globals';
import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AddressesController } from './addresses.controller.js';
import { AddressesService } from './addresses.service.js';

describe('AddressesController', () => {
  let controller: AddressesController;
  let service: jest.Mocked<AddressesService>;

  const mockAddress = { id: 'addr-1', userId: 'user-1', city: 'SP' } as never;
  const currentUser = { id: 'user-1', email: 'a@a.com', roles: [] };

  const createDto = {
    street: 'Rua A',
    number: '1',
    neighborhood: 'Centro',
    city: 'SP',
    state: 'SP',
    zipCode: '01310100',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AddressesController],
      providers: [
        {
          provide: AddressesService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(AddressesController);
    service = module.get(AddressesService);
  });

  // ─── create ──────────────────────────────────────────────────────────────

  describe('create', () => {
    it('delega ao AddressesService.create quando o userId bate com o usuário logado', async () => {
      service.create.mockResolvedValue(mockAddress);

      const result = await controller.create('user-1', createDto, currentUser);

      expect(service.create).toHaveBeenCalledWith('user-1', createDto);
      expect(result).toEqual(mockAddress);
    });

    it('lança ForbiddenException quando userId na rota não é do usuário logado', () => {
      expect(() =>
        controller.create('outro-user', createDto, currentUser),
      ).toThrow(ForbiddenException);
      expect(service.create).not.toHaveBeenCalled();
    });
  });

  // ─── findAll ─────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('delega ao AddressesService.findAll', async () => {
      service.findAll.mockResolvedValue([mockAddress]);

      const result = await controller.findAll('user-1', currentUser);

      expect(service.findAll).toHaveBeenCalledWith('user-1');
      expect(result).toEqual([mockAddress]);
    });

    it('lança ForbiddenException quando tenta listar endereços de outro usuário', () => {
      expect(() =>
        controller.findAll('outro-user', currentUser),
      ).toThrow(ForbiddenException);
    });
  });

  // ─── findOne ─────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('delega ao AddressesService.findOne', async () => {
      service.findOne.mockResolvedValue(mockAddress);

      const result = await controller.findOne('user-1', 'addr-1', currentUser);

      expect(service.findOne).toHaveBeenCalledWith('addr-1', 'user-1');
      expect(result).toEqual(mockAddress);
    });

    it('lança ForbiddenException quando tenta buscar endereço de outro usuário', () => {
      expect(() =>
        controller.findOne('outro-user', 'addr-1', currentUser),
      ).toThrow(ForbiddenException);
    });
  });

  // ─── update ──────────────────────────────────────────────────────────────

  describe('update', () => {
    it('delega ao AddressesService.update', async () => {
      service.update.mockResolvedValue({ ...mockAddress, city: 'RJ' } as never);

      const result = await controller.update('user-1', 'addr-1', { city: 'RJ' }, currentUser);

      expect(service.update).toHaveBeenCalledWith('addr-1', 'user-1', { city: 'RJ' });
      expect(result).toMatchObject({ city: 'RJ' });
    });

    it('lança ForbiddenException quando tenta atualizar endereço de outro usuário', () => {
      expect(() =>
        controller.update('outro-user', 'addr-1', { city: 'RJ' }, currentUser),
      ).toThrow(ForbiddenException);
    });
  });

  // ─── remove ──────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('delega ao AddressesService.remove', async () => {
      service.remove.mockResolvedValue(undefined);

      await controller.remove('user-1', 'addr-1', currentUser);

      expect(service.remove).toHaveBeenCalledWith('addr-1', 'user-1');
    });

    it('lança ForbiddenException quando tenta remover endereço de outro usuário', () => {
      expect(() =>
        controller.remove('outro-user', 'addr-1', currentUser),
      ).toThrow(ForbiddenException);
    });
  });
});
