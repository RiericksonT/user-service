import { ChangeRoleDto } from './dto/change-role.dto.js';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { AdminService } from './admin.service.js';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    listUsers(query: ListUsersQueryDto): Promise<import("./admin.service.js").PaginatedUsers>;
    blockUser(id: string): Promise<void>;
    unblockUser(id: string): Promise<void>;
    changeRole(id: string, body: ChangeRoleDto): Promise<void>;
}
