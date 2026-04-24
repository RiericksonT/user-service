import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserEntity } from './entities/user.entity.js';
import { UsersRepository } from './repositories/users.repository.js';
import { MailService } from '../mail/mail.service.js';
export declare class UsersService {
    private readonly usersRepository;
    private readonly mailService;
    constructor(usersRepository: UsersRepository, mailService: MailService);
    create(dto: CreateUserDto): Promise<UserEntity>;
    findOne(id: string): Promise<UserEntity>;
    update(id: string, dto: UpdateUserDto): Promise<UserEntity>;
    remove(id: string): Promise<void>;
}
