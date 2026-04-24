import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp, cleanDatabase, TEST_USER } from './setup.js';

describe('Users (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    app = await createApp();
    await cleanDatabase(app);

    // Cria o usuário de teste principal
    const createRes = await request(app.getHttpServer())
      .post('/users')
      .send(TEST_USER);
    userId = createRes.body.id as string;

    // Faz login para obter accessToken
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password });
    accessToken = loginRes.body.accessToken as string;
  });

  afterAll(async () => {
    await cleanDatabase(app);
    await app.close();
  });

  // ─── POST /users ───────────────────────────────────────────────────────

  describe('POST /users', () => {
    it('retorna 400 quando campos obrigatórios ausentes', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send({ email: 'incompleto@e2e.com' })
        .expect(400);
    });

    it('cria um segundo usuário e retorna 201 com dados (sem passwordHash)', async () => {
      const SECOND_USER = { ...TEST_USER, email: 'segundo@e2e.com', cpf: '11111111111' };
      const res = await request(app.getHttpServer())
        .post('/users')
        .send(SECOND_USER)
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('email', SECOND_USER.email);
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('retorna 409 ao tentar criar com e-mail duplicado', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send(TEST_USER)
        .expect(409);
    });

    it('retorna 409 ao tentar criar com CPF duplicado', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send({ ...TEST_USER, email: 'outro@e2e.com' })
        .expect(409);
    });
  });

  // ─── GET /users/:id ────────────────────────────────────────────────────

  describe('GET /users/:id', () => {
    it('retorna 401 sem autenticação', async () => {
      await request(app.getHttpServer()).get(`/users/${userId}`).expect(401);
    });

    it('retorna o usuário pelo id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/users/${userId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('id', userId);
      expect(res.body).toHaveProperty('email', TEST_USER.email);
    });

    it('retorna 404 para id inexistente', async () => {
      await request(app.getHttpServer())
        .get('/users/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  // ─── PATCH /users/:id ──────────────────────────────────────────────────

  describe('PATCH /users/:id', () => {
    it('retorna 401 sem autenticação', async () => {
      await request(app.getHttpServer())
        .patch(`/users/${userId}`)
        .send({ fullName: 'Novo Nome' })
        .expect(401);
    });

    it('atualiza dados do próprio usuário', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/users/${userId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ fullName: 'Nome Atualizado' })
        .expect(200);

      expect(res.body).toHaveProperty('fullName', 'Nome Atualizado');
    });

    it('retorna 403 ao tentar atualizar outro usuário', async () => {
      await request(app.getHttpServer())
        .patch('/users/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ fullName: 'X' })
        .expect(403);
    });
  });

  // ─── DELETE /users/:id ─────────────────────────────────────────────────

  describe('DELETE /users/:id', () => {
    it('retorna 403 ao tentar deletar outro usuário', async () => {
      await request(app.getHttpServer())
        .delete('/users/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
    });

    it('deleta o próprio usuário e retorna 204', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${userId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(204);
    });

    it('retorna 404 após soft delete', async () => {
      await request(app.getHttpServer())
        .get(`/users/${userId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });
});
