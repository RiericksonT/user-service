import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ChangeRoleDto } from './dto/change-role.dto.js';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { AdminService } from './admin.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('admin')
@Roles('ADMIN')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  listUsers(@Query() query: ListUsersQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Patch('users/:id/block')
  @HttpCode(HttpStatus.NO_CONTENT)
  blockUser(@Param('id') id: string) {
    return this.adminService.blockUser(id);
  }

  @Patch('users/:id/unblock')
  @HttpCode(HttpStatus.NO_CONTENT)
  unblockUser(@Param('id') id: string) {
    return this.adminService.unblockUser(id);
  }

  @Patch('users/:id/role')
  @HttpCode(HttpStatus.NO_CONTENT)
  changeRole(@Param('id') id: string, @Body() body: ChangeRoleDto) {
    return this.adminService.changeRole(id, body);
  }
}

