import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../src/auth/guards/roles.guard.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

export async function createApp(): Promise<INestApplication> {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();
  const reflector = app.get(Reflector);

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalGuards(new JwtAuthGuard(reflector), new RolesGuard(reflector));
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));

  await app.init();
  return app;
}

export async function cleanDatabase(app: INestApplication) {
  const prisma = app.get(PrismaService);
  // Deleta na ordem correta para respeitar foreign keys
  await prisma.refreshToken.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
}

export const TEST_USER = {
  fullName: 'Test User',
  email: 'test@e2e.com',
  cpf: '12345678901',
  password: 'senha123456',
  phoneNumber: '11999999999',
  birthDate: '1990-01-01',
  gender: 'MALE',
};
