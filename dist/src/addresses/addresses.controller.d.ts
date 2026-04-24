import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { AddressesService } from './addresses.service.js';
import type { RequestUser } from '../auth/strategies/jwt.strategy.js';
export declare class AddressesController {
    private readonly addressesService;
    constructor(addressesService: AddressesService);
    create(userId: string, body: CreateAddressDto, user: RequestUser): Promise<import("./entities/address.entity.js").AddressEntity>;
    findAll(userId: string, user: RequestUser): Promise<import("./entities/address.entity.js").AddressEntity[]>;
    findOne(userId: string, id: string, user: RequestUser): Promise<import("./entities/address.entity.js").AddressEntity>;
    update(userId: string, id: string, body: UpdateAddressDto, user: RequestUser): Promise<import("./entities/address.entity.js").AddressEntity>;
    remove(userId: string, id: string, user: RequestUser): Promise<void>;
}
