import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomBytes, createHash } from 'node:crypto';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserEntity } from './entities/user.entity.js';
import { UsersRepository } from './repositories/users.repository.js';
import { MailService } from '../mail/mail.service.js';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailService: MailService,
  ) {}

  async create(dto: CreateUserDto): Promise<UserEntity> {
    const [existingEmail, existingCpf] = await Promise.all([
      this.usersRepository.findByEmail(dto.email),
      this.usersRepository.findByCpf(dto.cpf),
    ]);

    if (existingEmail) {
      throw new ConflictException('E-mail já cadastrado');
    }
    if (existingCpf) {
      throw new ConflictException('CPF já cadastrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.usersRepository.create({ ...dto, passwordHash });

    // Gera token de verificação de e-mail (válido por 24h)
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.usersRepository.setEmailVerificationToken(user.id, tokenHash, expiresAt);

    // Envia e-mail de verificação (sem bloquear o retorno)
    this.mailService.sendVerificationEmail(user.email, rawToken).catch(() => null);

    return new UserEntity(user);
  }

  async findOne(id: string): Promise<UserEntity> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return new UserEntity(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserEntity> {
    await this.findOne(id); // garante que existe
    const user = await this.usersRepository.update(id, dto);
    return new UserEntity(user);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // garante que existe
    await this.usersRepository.softDelete(id);
  }
}
