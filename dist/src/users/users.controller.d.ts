import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';
import type { RequestUser } from '../auth/strategies/jwt.strategy.js';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(body: CreateUserDto): Promise<import("./entities/user.entity.js").UserEntity>;
    findOne(id: string): Promise<import("./entities/user.entity.js").UserEntity>;
    update(id: string, body: UpdateUserDto, user: RequestUser): Promise<import("./entities/user.entity.js").UserEntity>;
    remove(id: string, user: RequestUser): Promise<void>;
}
