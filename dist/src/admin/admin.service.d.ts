import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { ChangeRoleDto } from './dto/change-role.dto.js';
import { UsersRepository } from '../users/repositories/users.repository.js';
import { AuthRepository } from '../auth/repositories/auth.repository.js';
import { UserEntity } from '../users/entities/user.entity.js';
export interface PaginatedUsers {
    data: UserEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class AdminService {
    private readonly usersRepository;
    private readonly authRepository;
    constructor(usersRepository: UsersRepository, authRepository: AuthRepository);
    listUsers(query: ListUsersQueryDto): Promise<PaginatedUsers>;
    blockUser(id: string): Promise<void>;
    unblockUser(id: string): Promise<void>;
    changeRole(id: string, dto: ChangeRoleDto): Promise<void>;
    private ensureExists;
}
