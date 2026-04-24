var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomBytes, createHash } from 'node:crypto';
import { UserEntity } from './entities/user.entity.js';
import { UsersRepository } from './repositories/users.repository.js';
import { MailService } from '../mail/mail.service.js';
const BCRYPT_ROUNDS = 12;
let UsersService = class UsersService {
    usersRepository;
    mailService;
    constructor(usersRepository, mailService) {
        this.usersRepository = usersRepository;
        this.mailService = mailService;
    }
    async create(dto) {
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
        const rawToken = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await this.usersRepository.setEmailVerificationToken(user.id, tokenHash, expiresAt);
        this.mailService.sendVerificationEmail(user.email, rawToken).catch(() => null);
        return new UserEntity(user);
    }
    async findOne(id) {
        const user = await this.usersRepository.findById(id);
        if (!user)
            throw new NotFoundException('Usuário não encontrado');
        return new UserEntity(user);
    }
    async update(id, dto) {
        await this.findOne(id);
        const user = await this.usersRepository.update(id, dto);
        return new UserEntity(user);
    }
    async remove(id) {
        await this.findOne(id);
        await this.usersRepository.softDelete(id);
    }
};
UsersService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UsersRepository,
        MailService])
], UsersService);
export { UsersService };
//# sourceMappingURL=users.service.js.map