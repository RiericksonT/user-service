import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthRepository } from './auth.repository.js';

describe('AuthRepository', () => {
  let repo: AuthRepository;
  let prisma: {
    refreshToken: Record<string, jest.Mock>;
    role: Record<string, jest.Mock>;
  };

  const mockToken = {
    id: 'token-1',
    tokenHash: 'hash-abc',
    userId: 'user-1',
    expiresAt: new Date(Date.now() + 60_000),
    revokedAt: null,
  };

  const mockRole = { id: 'role-1', name: 'ADMIN' };

  beforeEach(async () => {
    prisma = {
      refreshToken: {
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      role: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repo = module.get(AuthRepository);
  });

  // ─── createRefreshToken ──────────────────────────────────────────────────

  it('createRefreshToken → chama refreshToken.create com os dados fornecidos', async () => {
    prisma.refreshToken.create.mockResolvedValue(mockToken);

    const data = {
      userId: 'user-1',
      tokenHash: 'hash-abc',
      expiresAt: new Date(),
      userAgent: 'jest',
      ipAddress: '127.0.0.1',
    };
    const result = await repo.createRefreshToken(data);

    expect(prisma.refreshToken.create).toHaveBeenCalledWith({ data });
    expect(result).toEqual(mockToken);
  });

  // ─── findRefreshToken ────────────────────────────────────────────────────

  it('findRefreshToken → busca token não revogado e não expirado', async () => {
    prisma.refreshToken.findFirst.mockResolvedValue(mockToken);

    const result = await repo.findRefreshToken('hash-abc');

    const call = prisma.refreshToken.findFirst.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { where: { tokenHash: string; revokedAt: null; expiresAt: { gt: unknown } } };
    expect(arg.where.tokenHash).toBe('hash-abc');
    expect(arg.where.revokedAt).toBeNull();
    expect(arg.where.expiresAt.gt).toBeInstanceOf(Date);
    expect(result).toEqual(mockToken);
  });

  // ─── revokeRefreshToken ──────────────────────────────────────────────────

  it('revokeRefreshToken → seta revokedAt no token', async () => {
    prisma.refreshToken.update.mockResolvedValue({ ...mockToken, revokedAt: new Date() });

    await repo.revokeRefreshToken('token-1');

    const call = prisma.refreshToken.update.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { where: { id: string }; data: { revokedAt: unknown } };
    expect(arg.where.id).toBe('token-1');
    expect(arg.data.revokedAt).toBeInstanceOf(Date);
  });

  // ─── revokeAllUserRefreshTokens ──────────────────────────────────────────

  it('revokeAllUserRefreshTokens → usa updateMany para userId', async () => {
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 2 });

    await repo.revokeAllUserRefreshTokens('user-1');

    const call = prisma.refreshToken.updateMany.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { where: { userId: string; revokedAt: null }; data: { revokedAt: unknown } };
    expect(arg.where.userId).toBe('user-1');
    expect(arg.where.revokedAt).toBeNull();
    expect(arg.data.revokedAt).toBeInstanceOf(Date);
  });

  // ─── findRoleByName ──────────────────────────────────────────────────────

  it('findRoleByName → chama role.findUnique com o nome', async () => {
    prisma.role.findUnique.mockResolvedValue(mockRole);

    const result = await repo.findRoleByName('ADMIN');

    expect(prisma.role.findUnique).toHaveBeenCalledWith({ where: { name: 'ADMIN' } });
    expect(result).toEqual(mockRole);
  });

  // ─── findRoleById ────────────────────────────────────────────────────────

  it('findRoleById → chama role.findUnique com o id', async () => {
    prisma.role.findUnique.mockResolvedValue(mockRole);

    const result = await repo.findRoleById('role-1');

    expect(prisma.role.findUnique).toHaveBeenCalledWith({ where: { id: 'role-1' } });
    expect(result).toEqual(mockRole);
  });
});
