import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp, cleanDatabase, TEST_USER } from './setup.js';

describe('Addresses (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let userId: string;
  let addressId: string;

  const ADDRESS_DTO = {
    street: 'Rua das Flores',
    number: '100',
    neighborhood: 'Centro',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01310100',
  };

  beforeAll(async () => {
    app = await createApp();
    await cleanDatabase(app);

    const userRes = await request(app.getHttpServer()).post('/users').send(TEST_USER);
    userId = userRes.body.id as string;

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password });
    accessToken = loginRes.body.accessToken as string;
  });

  afterAll(async () => {
    await cleanDatabase(app);
    await app.close();
  });

  // ─── POST /users/:userId/addresses ────────────────────────────────────

  describe('POST /users/:userId/addresses', () => {
    it('retorna 401 sem autenticação', async () => {
      await request(app.getHttpServer())
        .post(`/users/${userId}/addresses`)
        .send(ADDRESS_DTO)
        .expect(401);
    });

    it('retorna 403 ao criar endereço para outro usuário', async () => {
      await request(app.getHttpServer())
        .post('/users/00000000-0000-0000-0000-000000000001/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(ADDRESS_DTO)
        .expect(403);
    });

    it('retorna 400 com dados inválidos', async () => {
      await request(app.getHttpServer())
        .post(`/users/${userId}/addresses`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ street: 'Rua A' }) // faltam campos
        .expect(400);
    });

    it('cria endereço e retorna 201', async () => {
      const res = await request(app.getHttpServer())
        .post(`/users/${userId}/addresses`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(ADDRESS_DTO)
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('city', ADDRESS_DTO.city);
      addressId = res.body.id as string;
    });
  });

  // ─── GET /users/:userId/addresses ─────────────────────────────────────

  describe('GET /users/:userId/addresses', () => {
    it('retorna 403 ao listar endereços de outro usuário', async () => {
      await request(app.getHttpServer())
        .get('/users/00000000-0000-0000-0000-000000000001/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
    });

    it('lista os endereços do usuário', async () => {
      const res = await request(app.getHttpServer())
        .get(`/users/${userId}/addresses`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
    });
  });

  // ─── GET /users/:userId/addresses/:id ─────────────────────────────────

  describe('GET /users/:userId/addresses/:id', () => {
    it('retorna o endereço pelo id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/users/${userId}/addresses/${addressId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('id', addressId);
    });

    it('retorna 404 para id inexistente', async () => {
      await request(app.getHttpServer())
        .get(`/users/${userId}/addresses/00000000-0000-0000-0000-000000000000`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  // ─── PATCH /users/:userId/addresses/:id ───────────────────────────────

  describe('PATCH /users/:userId/addresses/:id', () => {
    it('atualiza o endereço', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/users/${userId}/addresses/${addressId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ city: 'Rio de Janeiro' })
        .expect(200);

      expect(res.body).toHaveProperty('city', 'Rio de Janeiro');
    });

    it('retorna 403 ao atualizar endereço de outro usuário', async () => {
      await request(app.getHttpServer())
        .patch(`/users/00000000-0000-0000-0000-000000000001/addresses/${addressId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ city: 'X' })
        .expect(403);
    });
  });

  // ─── DELETE /users/:userId/addresses/:id ──────────────────────────────

  describe('DELETE /users/:userId/addresses/:id', () => {
    it('retorna 403 ao remover endereço de outro usuário', async () => {
      await request(app.getHttpServer())
        .delete(`/users/00000000-0000-0000-0000-000000000001/addresses/${addressId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
    });

    it('remove o endereço e retorna 204', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${userId}/addresses/${addressId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(204);
    });

    it('lista vazia após remoção', async () => {
      const res = await request(app.getHttpServer())
        .get(`/users/${userId}/addresses`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toHaveLength(0);
    });
  });
});
