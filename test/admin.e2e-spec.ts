import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp, cleanDatabase, TEST_USER } from './setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Admin (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let regularToken: string;
  let regularUserId: string;
  let adminUserId: string;

  const ADMIN_USER = {
    fullName: 'Admin User',
    email: 'admin@e2e.com',
    cpf: '98765432100',
    password: 'adminsenha123',
    phoneNumber: '11988888888',
    birthDate: '1985-06-15',
    gender: 'FEMALE',
  };

  beforeAll(async () => {
    app = await createApp();
    await cleanDatabase(app);

    const prisma = app.get(PrismaService);

    // Garante que as roles existam
    await prisma.role.upsert({
      where: { name: 'ADMIN' },
      create: { name: 'ADMIN', description: 'Administrador' },
      update: {},
    });
    await prisma.role.upsert({
      where: { name: 'USER' },
      create: { name: 'USER', description: 'Usuário padrão' },
      update: {},
    });

    // Cria usuário admin
    const adminRes = await request(app.getHttpServer()).post('/users').send(ADMIN_USER);
    adminUserId = adminRes.body.id as string;

    // Promove a ADMIN diretamente no banco
    const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
    await prisma.userRole.create({ data: { userId: adminUserId, roleId: adminRole!.id } });

    // Login admin
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: ADMIN_USER.email, password: ADMIN_USER.password });
    adminToken = adminLogin.body.accessToken as string;

    // Cria usuário regular
    const userRes = await request(app.getHttpServer()).post('/users').send(TEST_USER);
    regularUserId = userRes.body.id as string;

    // Login regular
    const userLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password });
    regularToken = userLogin.body.accessToken as string;
  });

  afterAll(async () => {
    await cleanDatabase(app);
    await app.close();
  });

  // ─── GET /admin/users ──────────────────────────────────────────────────

  describe('GET /admin/users', () => {
    it('retorna 401 sem autenticação', async () => {
      await request(app.getHttpServer()).get('/admin/users').expect(401);
    });

    it('retorna 403 para usuário sem role ADMIN', async () => {
      await request(app.getHttpServer())
        .get('/admin/users')
        .set('Authorization', `Bearer ${regularToken}`)
        .expect(403);
    });

    it('retorna lista paginada de usuários para ADMIN', async () => {
      const res = await request(app.getHttpServer())
        .get('/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('page');
      expect(res.body).toHaveProperty('totalPages');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('suporta paginação via query params', async () => {
      const res = await request(app.getHttpServer())
        .get('/admin/users?page=1&limit=1')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.limit).toBe(1);
    });

    it('suporta busca por nome', async () => {
      const res = await request(app.getHttpServer())
        .get(`/admin/users?search=${ADMIN_USER.fullName}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0].email).toBe(ADMIN_USER.email);
    });
  });

  // ─── PATCH /admin/users/:id/block ─────────────────────────────────────

  describe('PATCH /admin/users/:id/block', () => {
    it('retorna 403 para não-admin', async () => {
      await request(app.getHttpServer())
        .patch(`/admin/users/${regularUserId}/block`)
        .set('Authorization', `Bearer ${regularToken}`)
        .expect(403);
    });

    it('bloqueia o usuário', async () => {
      await request(app.getHttpServer())
        .patch(`/admin/users/${regularUserId}/block`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
    });

    it('usuário bloqueado não consegue fazer login', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: TEST_USER.email, password: TEST_USER.password })
        .expect(401);
    });

    it('retorna 404 para id inexistente', async () => {
      await request(app.getHttpServer())
        .patch('/admin/users/00000000-0000-0000-0000-000000000000/block')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });

  // ─── PATCH /admin/users/:id/unblock ───────────────────────────────────

  describe('PATCH /admin/users/:id/unblock', () => {
    it('desbloqueia o usuário', async () => {
      await request(app.getHttpServer())
        .patch(`/admin/users/${regularUserId}/unblock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
    });

    it('usuário desbloqueado consegue fazer login novamente', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: TEST_USER.email, password: TEST_USER.password })
        .expect(200);

      expect(res.body).toHaveProperty('accessToken');
    });
  });

  // ─── PATCH /admin/users/:id/role ──────────────────────────────────────

  describe('PATCH /admin/users/:id/role', () => {
    it('retorna 400 com roleId inválido', async () => {
      await request(app.getHttpServer())
        .patch(`/admin/users/${regularUserId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ roleId: 'nao-e-uuid' })
        .expect(400);
    });

    it('retorna 404 para role inexistente', async () => {
      await request(app.getHttpServer())
        .patch(`/admin/users/${regularUserId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ roleId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' })
        .expect(404);
    });

    it('atribui role ao usuário com sucesso', async () => {
      const prisma = app.get(PrismaService);
      const userRole = await prisma.role.findUnique({ where: { name: 'USER' } });

      await request(app.getHttpServer())
        .patch(`/admin/users/${regularUserId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ roleId: userRole!.id })
        .expect(204);
    });
  });
});
