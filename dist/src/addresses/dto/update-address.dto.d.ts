import { AddressType } from '../../../generated/prisma/enums.js';
export declare class UpdateAddressDto {
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    reference?: string;
    type?: AddressType;
    isDefault?: boolean;
}
