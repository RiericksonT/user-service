import { Gender } from '../../../generated/prisma/enums.js';
export declare class UpdateUserDto {
    fullName?: string;
    phoneNumber?: string;
    birthDate?: string;
    gender?: Gender;
}
