var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from '../users/repositories/users.repository.js';
import { AuthRepository } from '../auth/repositories/auth.repository.js';
import { UserEntity } from '../users/entities/user.entity.js';
let AdminService = class AdminService {
    usersRepository;
    authRepository;
    constructor(usersRepository, authRepository) {
        this.usersRepository = usersRepository;
        this.authRepository = authRepository;
    }
    async listUsers(query) {
        const { users, total, page, limit } = await this.usersRepository.findMany(query);
        return {
            data: users.map((u) => new UserEntity(u)),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async blockUser(id) {
        await this.ensureExists(id);
        await this.usersRepository.setBlocked(id, true);
    }
    async unblockUser(id) {
        await this.ensureExists(id);
        await this.usersRepository.setBlocked(id, false);
    }
    async changeRole(id, dto) {
        await this.ensureExists(id);
        const role = await this.authRepository.findRoleById(dto.roleId);
        if (!role)
            throw new NotFoundException('Role não encontrada');
        await this.usersRepository.assignRole(id, dto.roleId);
    }
    async ensureExists(id) {
        const user = await this.usersRepository.findById(id);
        if (!user)
            throw new NotFoundException('Usuário não encontrado');
    }
};
AdminService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UsersRepository,
        AuthRepository])
], AdminService);
export { AdminService };
//# sourceMappingURL=admin.service.js.map