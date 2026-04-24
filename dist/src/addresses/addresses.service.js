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
import { AddressEntity } from './entities/address.entity.js';
import { AddressesRepository } from './repositories/addresses.repository.js';
let AddressesService = class AddressesService {
    addressesRepository;
    constructor(addressesRepository) {
        this.addressesRepository = addressesRepository;
    }
    async create(userId, dto) {
        const address = await this.addressesRepository.create(userId, dto);
        return new AddressEntity(address);
    }
    async findAll(userId) {
        const addresses = await this.addressesRepository.findAllByUser(userId);
        return addresses.map((a) => new AddressEntity(a));
    }
    async findOne(id, userId) {
        const address = await this.addressesRepository.findOne(id, userId);
        if (!address)
            throw new NotFoundException('Endereço não encontrado');
        return new AddressEntity(address);
    }
    async update(id, userId, dto) {
        await this.findOne(id, userId);
        const address = await this.addressesRepository.update(id, userId, dto);
        return new AddressEntity(address);
    }
    async remove(id, userId) {
        await this.findOne(id, userId);
        await this.addressesRepository.remove(id, userId);
    }
};
AddressesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [AddressesRepository])
], AddressesService);
export { AddressesService };
//# sourceMappingURL=addresses.service.js.map