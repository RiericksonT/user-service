import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateAddressDto } from '../dto/create-address.dto.js';
import { UpdateAddressDto } from '../dto/update-address.dto.js';

@Injectable()
export class AddressesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, data: CreateAddressDto) {
    // Se o novo endereço for padrão, remove o padrão dos outros antes
    if (data.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: { ...data, userId },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.address.findFirst({
      where: { id, userId },
    });
  }

  async update(id: string, userId: string, data: UpdateAddressDto) {
    // Se estiver definindo como padrão, remove o padrão dos outros antes
    if (data.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, NOT: { id } },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.update({
      where: { id },
      data,
    });
  }

  async remove(id: string, userId: string) {
    return this.prisma.address.delete({
      where: { id, userId },
    });
  }
}
