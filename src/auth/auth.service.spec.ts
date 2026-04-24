import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { AuthRepository } from './repositories/auth.repository.js';
import { UsersRepository } from '../users/repositories/users.repository.js';

// ─── Mock data ───────────────────────────────────────────────────────────────

const now = new Date('2024-01-01T10:00:00Z');
const TEST_PASSWORD = 'senha1234';
// Hash real com 1 round (rápido para testes)
const TEST_HASH = bcrypt.hashSync(TEST_PASSWORD, 1);

const mockUser = {
  id: 'user-1',
  fullName: 'João Silva',
  email: 'joao@example.com',
  cpf: '12345678901',
  passwordHash: TEST_HASH,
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

const mockStoredToken = {
  id: 'token-1',
  tokenHash: 'some-hash',
  userId: 'user-1',
  isRevoked: false,
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  createdAt: now,
  user: { id: 'user-1', email: 'joao@example.com' },
};

// ─── Suite ───────────────────────────────────────────────────────────────────

describe('AuthService', () => {
  let service: AuthService;
  let usersRepo: jest.Mocked<UsersRepository>;
  let authRepo: jest.Mocked<AuthRepository>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersRepository,
          useValue: {
            findByEmail: jest.fn(),
            findById: jest.fn(),
            incrementFailedLoginAttempts: jest.fn(),
            resetFailedLoginAttempts: jest.fn(),
            updateLastLogin: jest.fn(),
            lockUser: jest.fn(),
          },
        },
        {
          provide: AuthRepository,
          useValue: {
            createRefreshToken: jest.fn(),
            findRefreshToken: jest.fn(),
            revokeRefreshToken: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-token'),
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);
    usersRepo = module.get(UsersRepository);
    authRepo = module.get(AuthRepository);
    jwtService = module.get(JwtService);

    // Defaults para testes de login bem-sucedido
    usersRepo.findById.mockResolvedValue(mockUser);
    usersRepo.resetFailedLoginAttempts.mockResolvedValue(undefined as never);
    usersRepo.updateLastLogin.mockResolvedValue(undefined as never);
    authRepo.createRefreshToken.mockResolvedValue(undefined as never);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── login ───────────────────────────────────────────────────────────────

  describe('login', () => {
    const meta = {};

    it('lança UnauthorizedException quando usuário não existe', async () => {
      usersRepo.findByEmail.mockResolvedValue(null);
      const dto = { email: 'joao@example.com', password: TEST_PASSWORD };

      await expect(service.login(dto, meta)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(dto, meta)).rejects.toThrow('Credenciais inválidas');
    });

    it('lança UnauthorizedException quando usuário está bloqueado', async () => {
      usersRepo.findByEmail.mockResolvedValue({ ...mockUser, isBlocked: true });
      const dto = { email: 'joao@example.com', password: TEST_PASSWORD };

      await expect(service.login(dto, meta)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(dto, meta)).rejects.toThrow('Usuário bloqueado');
    });

    it('lança UnauthorizedException quando conta está temporariamente bloqueada', async () => {
      const lockedUntil = new Date(Date.now() + 10 * 60 * 1000);
      usersRepo.findByEmail.mockResolvedValue({ ...mockUser, lockedUntil });
      const dto = { email: 'joao@example.com', password: TEST_PASSWORD };

      await expect(service.login(dto, meta)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(dto, meta)).rejects.toThrow('Conta bloqueada temporariamente');
    });

    it('lança UnauthorizedException e incrementa tentativas quando senha errada', async () => {
      usersRepo.findByEmail.mockResolvedValue(mockUser);
      usersRepo.incrementFailedLoginAttempts.mockResolvedValue(undefined as never);
      usersRepo.findById.mockResolvedValue({ ...mockUser, failedLoginAttempts: 3 });
      const dto = { email: 'joao@example.com', password: 'senha_errada' };

      await expect(service.login(dto, meta)).rejects.toThrow('Credenciais inválidas');
      expect(usersRepo.incrementFailedLoginAttempts).toHaveBeenCalledWith('user-1');
    });

    it('bloqueia conta por 15 min após 5 tentativas falhas', async () => {
      usersRepo.findByEmail.mockResolvedValue(mockUser);
      usersRepo.incrementFailedLoginAttempts.mockResolvedValue(undefined as never);
      usersRepo.findById.mockResolvedValue({ ...mockUser, failedLoginAttempts: 5 });
      usersRepo.lockUser.mockResolvedValue(undefined as never);
      const dto = { email: 'joao@example.com', password: 'senha_errada' };

      await expect(service.login(dto, meta)).rejects.toThrow('Credenciais inválidas');
      expect(usersRepo.lockUser).toHaveBeenCalledWith('user-1', expect.any(Date));
    });

    it('retorna accessToken e refreshToken no login bem-sucedido', async () => {
      usersRepo.findByEmail.mockResolvedValue(mockUser);
      jwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');
      const dto = { email: 'joao@example.com', password: TEST_PASSWORD };

      const result = await service.login(dto, meta);

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(usersRepo.resetFailedLoginAttempts).toHaveBeenCalledWith('user-1');
      expect(usersRepo.updateLastLogin).toHaveBeenCalledWith('user-1');
      expect(authRepo.createRefreshToken).toHaveBeenCalled();
    });
  });

  // ─── refresh ─────────────────────────────────────────────────────────────

  describe('refresh', () => {
    const meta = {};

    it('lança UnauthorizedException quando token não existe/expirado', async () => {
      authRepo.findRefreshToken.mockResolvedValue(null);

      await expect(service.refresh('invalid-token', meta)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refresh('invalid-token', meta)).rejects.toThrow(
        'Refresh token inválido ou expirado',
      );
    });

    it('revoga o token atual e emite novo par (rotação)', async () => {
      authRepo.findRefreshToken.mockResolvedValue(mockStoredToken as never);
      authRepo.revokeRefreshToken.mockResolvedValue(undefined as never);
      jwtService.sign
        .mockReturnValueOnce('new-access-token')
        .mockReturnValueOnce('new-refresh-token');

      const result = await service.refresh('valid-token', meta);

      expect(authRepo.revokeRefreshToken).toHaveBeenCalledWith('token-1');
      expect(result.accessToken).toBe('new-access-token');
      expect(result.refreshToken).toBe('new-refresh-token');
    });
  });

  // ─── me ──────────────────────────────────────────────────────────────────

  describe('me', () => {
    it('lança NotFoundException quando usuário não existe', async () => {
      usersRepo.findById.mockResolvedValue(null);

      await expect(service.me('nao-existe')).rejects.toThrow(NotFoundException);
    });

    it('retorna UserEntity do usuário autenticado', async () => {
      usersRepo.findById.mockResolvedValue(mockUser);

      const result = await service.me('user-1');

      expect(result.id).toBe('user-1');
      expect(result.email).toBe('joao@example.com');
    });
  });
});

