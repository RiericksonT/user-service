import { jest } from '@jest/globals';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildContext(user?: object | null, handler?: object, cls?: object): ExecutionContext {
  return {
    getHandler: () => handler ?? {},
    getClass: () => cls ?? {},
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

// ─── JwtAuthGuard ─────────────────────────────────────────────────────────────

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let reflector: jest.Mocked<Reflector>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: Reflector,
          useValue: { getAllAndOverride: jest.fn() },
        },
      ],
    }).compile();

    guard = module.get(JwtAuthGuard);
    reflector = module.get(Reflector);
  });

  it('retorna true imediatamente quando rota é @Public()', () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    const ctx = buildContext();

    const result = guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(IS_PUBLIC_KEY, [
      expect.anything(),
      expect.anything(),
    ]);
  });

  it('delega ao AuthGuard("jwt") quando rota não é @Public()', () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    const ctx = buildContext();

    // super.canActivate lançará erro sem Passport configurado — apenas
    // verificamos que NÃO retornou true diretamente
    const callParent = jest.spyOn(
      Object.getPrototypeOf(Object.getPrototypeOf(guard)) as { canActivate: () => unknown },
      'canActivate',
    ).mockReturnValue(true as never);

    const result = guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(callParent).toHaveBeenCalledWith(ctx);
  });
});

// ─── RolesGuard ──────────────────────────────────────────────────────────────

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: jest.Mocked<Reflector>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        RolesGuard,
        {
          provide: Reflector,
          useValue: { getAllAndOverride: jest.fn() },
        },
      ],
    }).compile();

    guard = module.get(RolesGuard);
    reflector = module.get(Reflector);
  });

  it('retorna true quando não há @Roles() definido', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    const result = guard.canActivate(buildContext());

    expect(result).toBe(true);
  });

  it('retorna true quando @Roles() está vazio', () => {
    reflector.getAllAndOverride.mockReturnValue([]);

    const result = guard.canActivate(buildContext());

    expect(result).toBe(true);
  });

  it('retorna true quando usuário tem a role necessária', () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN']);
    const ctx = buildContext({ id: 'u1', email: 'a@a.com', roles: ['ADMIN'] });

    const result = guard.canActivate(ctx);

    expect(result).toBe(true);
  });

  it('retorna true quando usuário tem pelo menos uma das roles', () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN', 'MANAGER']);
    const ctx = buildContext({ id: 'u1', email: 'a@a.com', roles: ['MANAGER'] });

    const result = guard.canActivate(ctx);

    expect(result).toBe(true);
  });

  it('lança ForbiddenException quando usuário não tem a role necessária', () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN']);
    const ctx = buildContext({ id: 'u1', email: 'a@a.com', roles: ['USER'] });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(ctx)).toThrow('Acesso negado: permissão insuficiente');
  });

  it('lança ForbiddenException quando user é null', () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN']);
    const ctx = buildContext(null);

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('verifica as chaves ROLES_KEY nos handler e class', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    const handler = {};
    const cls = {};
    const ctx = buildContext({}, handler, cls);

    guard.canActivate(ctx);

    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [handler, cls]);
  });
});
