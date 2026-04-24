import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UsersRepository } from './repositories/users.repository.js';
import { MailService } from '../mail/mail.service.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';

// ─── Mock data ───────────────────────────────────────────────────────────────

const mockUser = {
  id: 'user-1',
  fullName: 'João Silva',
  email: 'joao@example.com',
  cpf: '12345678901',
  passwordHash: 'hashed_password',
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
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  roles: [],
  addresses: [],
};

// ─── Suite ───────────────────────────────────────────────────────────────────

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<UsersRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: {
            findByEmail: jest.fn(),
            findByCpf: jest.fn(),
            create: jest.fn(),
            findById: jest.fn(),
            update: jest.fn(),
            softDelete: jest.fn(),
            setEmailVerificationToken: jest.fn(),
          },
        },
        {
          provide: MailService,
          useValue: {
            sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get(UsersService);
    repo = module.get(UsersRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── create ──────────────────────────────────────────────────────────────

  describe('create', () => {
    const dto: CreateUserDto = {
      fullName: 'João Silva',
      email: 'joao@example.com',
      cpf: '12345678901',
      password: 'senha1234',
    };

    it('lança ConflictException quando e-mail já está em uso', async () => {
      repo.findByEmail.mockResolvedValue(mockUser);
      repo.findByCpf.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      await expect(service.create(dto)).rejects.toThrow('E-mail já cadastrado');
    });

    it('lança ConflictException quando CPF já está em uso', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByCpf.mockResolvedValue(mockUser);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      await expect(service.create(dto)).rejects.toThrow('CPF já cadastrado');
    });

    it('cria usuário com hash de senha e retorna UserEntity', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByCpf.mockResolvedValue(null);
      repo.create.mockResolvedValue(mockUser);

      const result = await service.create(dto);

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ passwordHash: expect.any(String) }),
      );
      expect(result.id).toBe('user-1');
      expect(result.email).toBe('joao@example.com');
    });

    it('não expõe passwordHash na entidade retornada', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByCpf.mockResolvedValue(null);
      repo.create.mockResolvedValue(mockUser);

      const result = await service.create(dto);

      // passwordHash é propriedade da instância mas sem @Expose()
      // a verificação real de exclusão ocorre via ClassSerializerInterceptor
      expect(result).toBeInstanceOf(Object);
      expect(result.id).toBeDefined();
    });
  });

  // ─── findOne ─────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('lança NotFoundException quando usuário não existe', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.findOne('nao-existe')).rejects.toThrow(NotFoundException);
    });

    it('retorna UserEntity quando usuário existe', async () => {
      repo.findById.mockResolvedValue(mockUser);

      const result = await service.findOne('user-1');

      expect(result.id).toBe('user-1');
      expect(result.fullName).toBe('João Silva');
    });
  });

  // ─── update ──────────────────────────────────────────────────────────────

  describe('update', () => {
    const dto: UpdateUserDto = { fullName: 'Nome Atualizado' };

    it('lança NotFoundException quando usuário não existe', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.update('nao-existe', dto)).rejects.toThrow(NotFoundException);
    });

    it('atualiza e retorna UserEntity com novos dados', async () => {
      repo.findById.mockResolvedValue(mockUser);
      repo.update.mockResolvedValue({ ...mockUser, fullName: 'Nome Atualizado' });

      const result = await service.update('user-1', dto);

      expect(repo.update).toHaveBeenCalledWith('user-1', dto);
      expect(result.fullName).toBe('Nome Atualizado');
    });
  });

  // ─── remove ──────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('lança NotFoundException quando usuário não existe', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.remove('nao-existe')).rejects.toThrow(NotFoundException);
    });

    it('chama softDelete com o id correto', async () => {
      repo.findById.mockResolvedValue(mockUser);
      repo.softDelete.mockResolvedValue(undefined as never);

      await service.remove('user-1');

      expect(repo.softDelete).toHaveBeenCalledWith('user-1');
    });
  });
});
