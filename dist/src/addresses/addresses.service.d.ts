import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { AddressEntity } from './entities/address.entity.js';
import { AddressesRepository } from './repositories/addresses.repository.js';
export declare class AddressesService {
    private readonly addressesRepository;
    constructor(addressesRepository: AddressesRepository);
    create(userId: string, dto: CreateAddressDto): Promise<AddressEntity>;
    findAll(userId: string): Promise<AddressEntity[]>;
    findOne(id: string, userId: string): Promise<AddressEntity>;
    update(id: string, userId: string, dto: UpdateAddressDto): Promise<AddressEntity>;
    remove(id: string, userId: string): Promise<void>;
}
