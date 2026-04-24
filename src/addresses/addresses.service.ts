import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { AddressEntity } from './entities/address.entity.js';
import { AddressesRepository } from './repositories/addresses.repository.js';

@Injectable()
export class AddressesService {
  constructor(private readonly addressesRepository: AddressesRepository) {}

  async create(userId: string, dto: CreateAddressDto): Promise<AddressEntity> {
    const address = await this.addressesRepository.create(userId, dto);
    return new AddressEntity(address);
  }

  async findAll(userId: string): Promise<AddressEntity[]> {
    const addresses = await this.addressesRepository.findAllByUser(userId);
    return addresses.map((a) => new AddressEntity(a));
  }

  async findOne(id: string, userId: string): Promise<AddressEntity> {
    const address = await this.addressesRepository.findOne(id, userId);
    if (!address) throw new NotFoundException('Endereço não encontrado');
    return new AddressEntity(address);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateAddressDto,
  ): Promise<AddressEntity> {
    await this.findOne(id, userId); // garante que existe e pertence ao usuário
    const address = await this.addressesRepository.update(id, userId, dto);
    return new AddressEntity(address);
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.findOne(id, userId); // garante que existe e pertence ao usuário
    await this.addressesRepository.remove(id, userId);
  }
}
