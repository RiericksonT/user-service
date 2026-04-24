import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { AddressesService } from './addresses.service.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { RequestUser } from '../auth/strategies/jwt.strategy.js';

@Controller('users/:userId/addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Param('userId') userId: string,
    @Body() body: CreateAddressDto,
    @CurrentUser() user: RequestUser,
  ) {
    if (user.id !== userId) throw new ForbiddenException('Acesso negado');
    return this.addressesService.create(userId, body);
  }

  @Get()
  findAll(@Param('userId') userId: string, @CurrentUser() user: RequestUser) {
    if (user.id !== userId) throw new ForbiddenException('Acesso negado');
    return this.addressesService.findAll(userId);
  }

  @Get(':id')
  findOne(
    @Param('userId') userId: string,
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    if (user.id !== userId) throw new ForbiddenException('Acesso negado');
    return this.addressesService.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('userId') userId: string,
    @Param('id') id: string,
    @Body() body: UpdateAddressDto,
    @CurrentUser() user: RequestUser,
  ) {
    if (user.id !== userId) throw new ForbiddenException('Acesso negado');
    return this.addressesService.update(id, userId, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('userId') userId: string,
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    if (user.id !== userId) throw new ForbiddenException('Acesso negado');
    return this.addressesService.remove(id, userId);
  }
}

