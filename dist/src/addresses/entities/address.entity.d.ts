import { AddressType } from '../../../generated/prisma/enums.js';
export declare class AddressEntity {
    id: string;
    userId: string;
    street: string;
    number: string;
    complement: string | null;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    reference: string | null;
    type: AddressType;
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
    constructor(partial: Record<string, unknown>);
}
