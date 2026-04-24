var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, HttpStatus, Param, Patch, Post, } from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { AddressesService } from './addresses.service.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
let AddressesController = class AddressesController {
    addressesService;
    constructor(addressesService) {
        this.addressesService = addressesService;
    }
    create(userId, body, user) {
        if (user.id !== userId)
            throw new ForbiddenException('Acesso negado');
        return this.addressesService.create(userId, body);
    }
    findAll(userId, user) {
        if (user.id !== userId)
            throw new ForbiddenException('Acesso negado');
        return this.addressesService.findAll(userId);
    }
    findOne(userId, id, user) {
        if (user.id !== userId)
            throw new ForbiddenException('Acesso negado');
        return this.addressesService.findOne(id, userId);
    }
    update(userId, id, body, user) {
        if (user.id !== userId)
            throw new ForbiddenException('Acesso negado');
        return this.addressesService.update(id, userId, body);
    }
    remove(userId, id, user) {
        if (user.id !== userId)
            throw new ForbiddenException('Acesso negado');
        return this.addressesService.remove(id, userId);
    }
};
__decorate([
    Post(),
    HttpCode(HttpStatus.CREATED),
    __param(0, Param('userId')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateAddressDto, Object]),
    __metadata("design:returntype", void 0)
], AddressesController.prototype, "create", null);
__decorate([
    Get(),
    __param(0, Param('userId')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AddressesController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    __param(0, Param('userId')),
    __param(1, Param('id')),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], AddressesController.prototype, "findOne", null);
__decorate([
    Patch(':id'),
    __param(0, Param('userId')),
    __param(1, Param('id')),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, UpdateAddressDto, Object]),
    __metadata("design:returntype", void 0)
], AddressesController.prototype, "update", null);
__decorate([
    Delete(':id'),
    HttpCode(HttpStatus.NO_CONTENT),
    __param(0, Param('userId')),
    __param(1, Param('id')),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], AddressesController.prototype, "remove", null);
AddressesController = __decorate([
    Controller('users/:userId/addresses'),
    __metadata("design:paramtypes", [AddressesService])
], AddressesController);
export { AddressesController };
//# sourceMappingURL=addresses.controller.js.map