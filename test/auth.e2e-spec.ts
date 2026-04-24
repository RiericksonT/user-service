import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp, cleanDatabase, TEST_USER } from './setup.js';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshToken: string;

  beforeAll(async () => {
    app = await createApp();
    await cleanDatabase(app);
    // Cria o usuário de teste
    await request(app.getHttpServer()).post('/users').send(TEST_USER);
  });

  afterAll(async () => {
    await cleanDatabase(app);
    await app.close();
  });

  // ─── POST /auth/login ──────────────────────────────────────────────────

  describe('POST /auth/login', () => {
    it('retorna 401 com credenciais inválidas', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: TEST_USER.email, password: 'errada123' })
        .expect(401);
    });

    it('retorna 401 para e-mail inexistente', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'naoexiste@x.com', password: '12345678' })
        .expect(401);
    });

    it('retorna 400 quando campos obrigatórios ausentes', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: TEST_USER.email })
        .expect(400);
    });

    it('retorna 200 com accessToken e refreshToken ao logar', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: TEST_USER.email, password: TEST_USER.password })
        .expect(200);

      expect(res.body).toHaveProperty('accessToken');
      expect(res.body).toHaveProperty('refreshToken');
      accessToken = res.body.accessToken as string;
      refreshToken = res.body.refreshToken as string;
    });
  });

  // ─── GET /auth/me ──────────────────────────────────────────────────────

  describe('GET /auth/me', () => {
    it('retorna 401 sem token', async () => {
      await request(app.getHttpServer()).get('/auth/me').expect(401);
    });

    it('retorna 401 com token inválido', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer token-invalido')
        .expect(401);
    });

    it('retorna os dados do usuário autenticado', async () => {
      const res = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('email', TEST_USER.email);
      expect(res.body).not.toHaveProperty('passwordHash');
    });
  });

  // ─── POST /auth/refresh ────────────────────────────────────────────────

  describe('POST /auth/refresh', () => {
    it('retorna 401 com refresh token inválido', async () => {
      await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'token-invalido' })
        .expect(401);
    });

    it('retorna novos tokens ao renovar', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(res.body).toHaveProperty('accessToken');
      expect(res.body).toHaveProperty('refreshToken');
      // Token antigo é revogado após rotação
      accessToken = res.body.accessToken as string;
    });
  });

  // ─── GET /auth/verify-email ────────────────────────────────────────────

  describe('GET /auth/verify-email', () => {
    it('retorna 400 com token inválido', async () => {
      await request(app.getHttpServer())
        .get('/auth/verify-email?token=tokeninvalido')
        .expect(400);
    });
  });
});
