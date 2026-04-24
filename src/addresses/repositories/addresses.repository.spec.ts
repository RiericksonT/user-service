import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AddressesRepository } from './addresses.repository.js';

describe('AddressesRepository', () => {
  let repo: AddressesRepository;
  let prisma: { address: Record<string, jest.Mock> };

  const mockAddress = {
    id: 'addr-1',
    userId: 'user-1',
    city: 'SP',
    isDefault: false,
  };

  const createDto = {
    street: 'Rua A',
    number: '1',
    neighborhood: 'Centro',
    city: 'SP',
    state: 'SP',
    zipCode: '01310100',
    isDefault: false,
  };

  beforeEach(async () => {
    prisma = {
      address: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddressesRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repo = module.get(AddressesRepository);
  });

  // ─── create ──────────────────────────────────────────────────────────────

  it('create sem isDefault → não chama updateMany e cria o endereço', async () => {
    prisma.address.create.mockResolvedValue(mockAddress);

    const result = await repo.create('user-1', createDto);

    expect(prisma.address.updateMany).not.toHaveBeenCalled();
    expect(prisma.address.create).toHaveBeenCalledWith({
      data: { ...createDto, userId: 'user-1' },
    });
    expect(result).toEqual(mockAddress);
  });

  it('create com isDefault:true → remove padrão dos outros antes de criar', async () => {
    prisma.address.updateMany.mockResolvedValue({ count: 1 });
    prisma.address.create.mockResolvedValue({ ...mockAddress, isDefault: true });

    await repo.create('user-1', { ...createDto, isDefault: true });

    expect(prisma.address.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      data: { isDefault: false },
    });
    expect(prisma.address.create).toHaveBeenCalled();
  });

  // ─── findAllByUser ───────────────────────────────────────────────────────

  it('findAllByUser → retorna endereços do usuário ordenados', async () => {
    prisma.address.findMany.mockResolvedValue([mockAddress]);

    const result = await repo.findAllByUser('user-1');

    expect(prisma.address.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    expect(result).toEqual([mockAddress]);
  });

  // ─── findOne ─────────────────────────────────────────────────────────────

  it('findOne → busca por id e userId', async () => {
    prisma.address.findFirst.mockResolvedValue(mockAddress);

    const result = await repo.findOne('addr-1', 'user-1');

    expect(prisma.address.findFirst).toHaveBeenCalledWith({
      where: { id: 'addr-1', userId: 'user-1' },
    });
    expect(result).toEqual(mockAddress);
  });

  it('findOne → retorna null quando não encontrado', async () => {
    prisma.address.findFirst.mockResolvedValue(null);

    const result = await repo.findOne('not-exist', 'user-1');

    expect(result).toBeNull();
  });

  // ─── update ──────────────────────────────────────────────────────────────

  it('update sem isDefault → não chama updateMany e atualiza o endereço', async () => {
    prisma.address.update.mockResolvedValue({ ...mockAddress, city: 'RJ' });

    const result = await repo.update('addr-1', 'user-1', { city: 'RJ' });

    expect(prisma.address.updateMany).not.toHaveBeenCalled();
    expect(prisma.address.update).toHaveBeenCalledWith({
      where: { id: 'addr-1' },
      data: { city: 'RJ' },
    });
    expect(result).toMatchObject({ city: 'RJ' });
  });

  it('update com isDefault:true → remove padrão dos outros antes de atualizar', async () => {
    prisma.address.updateMany.mockResolvedValue({ count: 1 });
    prisma.address.update.mockResolvedValue({ ...mockAddress, isDefault: true });

    await repo.update('addr-1', 'user-1', { isDefault: true });

    expect(prisma.address.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', NOT: { id: 'addr-1' } },
      data: { isDefault: false },
    });
  });

  // ─── remove ──────────────────────────────────────────────────────────────

  it('remove → chama address.delete com id e userId', async () => {
    prisma.address.delete.mockResolvedValue(mockAddress);

    await repo.remove('addr-1', 'user-1');

    expect(prisma.address.delete).toHaveBeenCalledWith({
      where: { id: 'addr-1', userId: 'user-1' },
    });
  });
});
