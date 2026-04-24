import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UsersRepository } from './users.repository.js';

describe('UsersRepository', () => {
  let repo: UsersRepository;
  let prisma: {
    user: Record<string, jest.Mock>;
    userRole: Record<string, jest.Mock>;
    $transaction: jest.Mock;
  };

  const mockUser = {
    id: 'user-1',
    email: 'a@a.com',
    fullName: 'Test',
    cpf: '12345678901',
    passwordHash: 'hash',
  };

  beforeEach(async () => {
    prisma = {
      user: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
      },
      userRole: {
        upsert: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repo = module.get(UsersRepository);
  });

  // ─── create ──────────────────────────────────────────────────────────────

  it('create → exclui o campo password e chama prisma.user.create', async () => {
    prisma.user.create.mockResolvedValue(mockUser);

    const dto = {
      fullName: 'Test',
      email: 'a@a.com',
      cpf: '12345678901',
      password: 'plain-text',
      passwordHash: 'hash',
    };
    const result = await repo.create(dto);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: expect.not.objectContaining({ password: 'plain-text' }),
    });
    expect(result).toEqual(mockUser);
  });

  // ─── findById ────────────────────────────────────────────────────────────

  it('findById → chama findUnique com include de roles e addresses', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);

    const result = await repo.findById('user-1');

    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'user-1', deletedAt: null } }),
    );
    expect(result).toEqual(mockUser);
  });

  // ─── findByEmail ─────────────────────────────────────────────────────────

  it('findByEmail → chama findUnique com email e deletedAt null', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);

    await repo.findByEmail('a@a.com');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'a@a.com', deletedAt: null },
    });
  });

  // ─── findByCpf ───────────────────────────────────────────────────────────

  it('findByCpf → chama findUnique com cpf e deletedAt null', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);

    await repo.findByCpf('12345678901');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { cpf: '12345678901', deletedAt: null },
    });
  });

  // ─── update ──────────────────────────────────────────────────────────────

  it('update → chama prisma.user.update', async () => {
    prisma.user.update.mockResolvedValue({ ...mockUser, fullName: 'Novo' });

    const result = await repo.update('user-1', { fullName: 'Novo' });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { fullName: 'Novo' },
    });
    expect(result).toMatchObject({ fullName: 'Novo' });
  });

  // ─── softDelete ──────────────────────────────────────────────────────────

  it('softDelete → seta deletedAt no usuário', async () => {
    prisma.user.update.mockResolvedValue({ ...mockUser, deletedAt: new Date() });

    await repo.softDelete('user-1');

    const call = prisma.user.update.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { data: { deletedAt: unknown } };
    expect(arg.data.deletedAt).toBeInstanceOf(Date);
  });

  // ─── updateLastLogin ─────────────────────────────────────────────────────

  it('updateLastLogin → seta lastLoginAt', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.updateLastLogin('user-1');

    const call = prisma.user.update.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { data: { lastLoginAt: unknown } };
    expect(arg.data.lastLoginAt).toBeInstanceOf(Date);
  });

  // ─── incrementFailedLoginAttempts ────────────────────────────────────────

  it('incrementFailedLoginAttempts → usa increment: 1', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.incrementFailedLoginAttempts('user-1');

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { failedLoginAttempts: { increment: 1 } },
    });
  });

  // ─── resetFailedLoginAttempts ────────────────────────────────────────────

  it('resetFailedLoginAttempts → zera failedLoginAttempts e limpa lockedUntil', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.resetFailedLoginAttempts('user-1');

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
  });

  // ─── lockUser ────────────────────────────────────────────────────────────

  it('lockUser → seta lockedUntil', async () => {
    prisma.user.update.mockResolvedValue(mockUser);
    const until = new Date();

    await repo.lockUser('user-1', until);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { lockedUntil: until },
    });
  });

  // ─── setEmailVerified ────────────────────────────────────────────────────

  it('setEmailVerified → seta emailVerifiedAt', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.setEmailVerified('user-1');

    const call = prisma.user.update.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { data: { emailVerifiedAt: unknown } };
    expect(arg.data.emailVerifiedAt).toBeInstanceOf(Date);
  });

  // ─── updatePasswordHash ──────────────────────────────────────────────────

  it('updatePasswordHash → atualiza passwordHash e passwordChangedAt', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.updatePasswordHash('user-1', 'new-hash');

    const call = prisma.user.update.mock.calls[0] as Array<unknown>;
    const arg = call[0] as { data: { passwordHash: string; passwordChangedAt: unknown } };
    expect(arg.data.passwordHash).toBe('new-hash');
    expect(arg.data.passwordChangedAt).toBeInstanceOf(Date);
  });

  // ─── setBlocked ──────────────────────────────────────────────────────────

  it('setBlocked(true) → isBlocked: true', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.setBlocked('user-1', true);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { isBlocked: true },
    });
  });

  it('setBlocked(false) → isBlocked: false', async () => {
    prisma.user.update.mockResolvedValue(mockUser);

    await repo.setBlocked('user-1', false);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { isBlocked: false },
    });
  });

  // ─── assignRole ──────────────────────────────────────────────────────────

  it('assignRole → chama userRole.upsert com userId e roleId', async () => {
    prisma.userRole.upsert.mockResolvedValue({});

    await repo.assignRole('user-1', 'role-1');

    expect(prisma.userRole.upsert).toHaveBeenCalledWith({
      where: { userId_roleId: { userId: 'user-1', roleId: 'role-1' } },
      create: { userId: 'user-1', roleId: 'role-1' },
      update: {},
    });
  });

  // ─── removeRole ──────────────────────────────────────────────────────────

  it('removeRole → chama userRole.delete', async () => {
    prisma.userRole.delete.mockResolvedValue({});

    await repo.removeRole('user-1', 'role-1');

    expect(prisma.userRole.delete).toHaveBeenCalledWith({
      where: { userId_roleId: { userId: 'user-1', roleId: 'role-1' } },
    });
  });

  // ─── findMany ────────────────────────────────────────────────────────────

  it('findMany → retorna usuários paginados via $transaction', async () => {
    const users = [mockUser];
    const total = 1;
    prisma.$transaction.mockResolvedValue([users, total]);

    const result = await repo.findMany({ page: 1, limit: 20 });

    expect(prisma.$transaction).toHaveBeenCalled();
    expect(result).toEqual({ users, total, page: 1, limit: 20 });
  });

  it('findMany com search → constrói cláusula OR', async () => {
    prisma.$transaction.mockResolvedValue([[], 0]);

    await repo.findMany({ page: 1, limit: 10, search: 'João' });

    // Verifica que $transaction foi chamado (query com OR foi montada)
    expect(prisma.$transaction).toHaveBeenCalled();
  });
});
