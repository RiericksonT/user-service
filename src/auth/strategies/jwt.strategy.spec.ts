import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(() => {
    strategy = new JwtStrategy();
  });

  describe('validate', () => {
    it('retorna RequestUser quando payload é válido', () => {
      const payload = {
        sub: 'user-1',
        email: 'a@a.com',
        roles: ['USER'],
      };

      const result = strategy.validate(payload);

      expect(result).toEqual({
        id: 'user-1',
        email: 'a@a.com',
        roles: ['USER'],
      });
    });

    it('lança UnauthorizedException quando sub está ausente', () => {
      const payload = { sub: '', email: 'a@a.com', roles: [] };

      expect(() => strategy.validate(payload)).toThrow(UnauthorizedException);
      expect(() => strategy.validate(payload)).toThrow('Token inválido');
    });

    it('lança UnauthorizedException quando email está ausente', () => {
      const payload = { sub: 'user-1', email: '', roles: [] };

      expect(() => strategy.validate(payload)).toThrow(UnauthorizedException);
    });

    it('mapeia sub para id no objeto retornado', () => {
      const result = strategy.validate({
        sub: 'uuid-123',
        email: 'b@b.com',
        roles: ['ADMIN'],
      });

      expect(result.id).toBe('uuid-123');
    });
  });
});
