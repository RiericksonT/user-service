import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AddressesService } from './addresses.service.js';
import { AddressesRepository } from './repositories/addresses.repository.js';
import type { CreateAddressDto } from './dto/create-address.dto.js';
import type { UpdateAddressDto } from './dto/update-address.dto.js';

// ─── Mock data ───────────────────────────────────────────────────────────────

const now = new Date('2024-01-01');

const mockAddress = {
  id: 'addr-1',
  userId: 'user-1',
  street: 'Rua das Flores',
  number: '123',
  complement: null,
  neighborhood: 'Centro',
  city: 'São Paulo',
  state: 'SP',
  zipCode: '01310100',
  country: 'BR',
  reference: null,
  type: null,
  isDefault: false,
  createdAt: now,
  updatedAt: now,
};

// ─── Suite ───────────────────────────────────────────────────────────────────

describe('AddressesService', () => {
  let service: AddressesService;
  let repo: jest.Mocked<AddressesRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddressesService,
        {
          provide: AddressesRepository,
          useValue: {
            create: jest.fn(),
            findAllByUser: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(AddressesService);
    repo = module.get(AddressesRepository);
  });

  // ─── create ──────────────────────────────────────────────────────────────

  describe('create', () => {
    const dto: CreateAddressDto = {
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310100',
    };

    it('cria e retorna AddressEntity', async () => {
      repo.create.mockResolvedValue(mockAddress as never);

      const result = await service.create('user-1', dto);

      expect(repo.create).toHaveBeenCalledWith('user-1', dto);
      expect(result.id).toBe('addr-1');
      expect(result.city).toBe('São Paulo');
    });
  });

  // ─── findAll ─────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('retorna array de AddressEntity do usuário', async () => {
      repo.findAllByUser.mockResolvedValue([mockAddress] as never);

      const result = await service.findAll('user-1');

      expect(repo.findAllByUser).toHaveBeenCalledWith('user-1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('addr-1');
    });

    it('retorna array vazio quando usuário não tem endereços', async () => {
      repo.findAllByUser.mockResolvedValue([]);

      const result = await service.findAll('user-1');

      expect(result).toEqual([]);
    });
  });

  // ─── findOne ─────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('lança NotFoundException quando endereço não existe', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.findOne('nao-existe', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('nao-existe', 'user-1')).rejects.toThrow(
        'Endereço não encontrado',
      );
    });

    it('retorna AddressEntity quando endereço existe', async () => {
      repo.findOne.mockResolvedValue(mockAddress as never);

      const result = await service.findOne('addr-1', 'user-1');

      expect(repo.findOne).toHaveBeenCalledWith('addr-1', 'user-1');
      expect(result.id).toBe('addr-1');
    });
  });

  // ─── update ──────────────────────────────────────────────────────────────

  describe('update', () => {
    const dto: UpdateAddressDto = { city: 'Campinas' };

    it('lança NotFoundException quando endereço não existe', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.update('nao-existe', 'user-1', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('atualiza e retorna AddressEntity com novos dados', async () => {
      repo.findOne.mockResolvedValue(mockAddress as never);
      repo.update.mockResolvedValue({ ...mockAddress, city: 'Campinas' } as never);

      const result = await service.update('addr-1', 'user-1', dto);

      expect(repo.update).toHaveBeenCalledWith('addr-1', 'user-1', dto);
      expect(result.city).toBe('Campinas');
    });
  });

  // ─── remove ──────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('lança NotFoundException quando endereço não existe', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.remove('nao-existe', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('chama remove no repositório com os ids corretos', async () => {
      repo.findOne.mockResolvedValue(mockAddress as never);
      repo.remove.mockResolvedValue(undefined as never);

      await service.remove('addr-1', 'user-1');

      expect(repo.remove).toHaveBeenCalledWith('addr-1', 'user-1');
    });
  });
});
