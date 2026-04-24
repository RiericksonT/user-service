import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  let service: jest.Mocked<AuthService>;

  const mockTokens = { accessToken: 'access-jwt', refreshToken: 'refresh-jwt' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: jest.fn(),
            refresh: jest.fn(),
            me: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(AuthController);
    service = module.get(AuthService);
  });

  // ─── login ───────────────────────────────────────────────────────────────

  describe('login', () => {
    it('delega ao AuthService.login e retorna tokens', async () => {
      service.login.mockResolvedValue(mockTokens);

      const req = {
        headers: { 'user-agent': 'jest' },
        ip: '127.0.0.1',
      } as never;

      const result = await controller.login(
        { email: 'a@a.com', password: '12345678' },
        req,
      );

      expect(service.login).toHaveBeenCalledWith(
        { email: 'a@a.com', password: '12345678' },
        { userAgent: 'jest', ipAddress: '127.0.0.1' },
      );
      expect(result).toEqual(mockTokens);
    });
  });

  // ─── refresh ─────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('delega ao AuthService.refresh e retorna novos tokens', async () => {
      const newTokens = { accessToken: 'new-access', refreshToken: 'new-refresh' };
      service.refresh.mockResolvedValue(newTokens);

      const req = {
        headers: { 'user-agent': 'jest' },
        ip: '127.0.0.1',
      } as never;

      const result = await controller.refresh(
        { refreshToken: 'old-refresh-token' },
        req,
      );

      expect(service.refresh).toHaveBeenCalledWith('old-refresh-token', {
        userAgent: 'jest',
        ipAddress: '127.0.0.1',
      });
      expect(result).toEqual(newTokens);
    });
  });

  // ─── me ──────────────────────────────────────────────────────────────────

  describe('me', () => {
    it('delega ao AuthService.me com o id do usuário autenticado', async () => {
      const userEntity = { id: 'user-1', email: 'a@a.com' } as never;
      service.me.mockResolvedValue(userEntity);

      const currentUser = { id: 'user-1', email: 'a@a.com', roles: [] };
      const result = await controller.me(currentUser);

      expect(service.me).toHaveBeenCalledWith('user-1');
      expect(result).toEqual(userEntity);
    });
  });
});
