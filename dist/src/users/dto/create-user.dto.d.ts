import { Gender } from '../../../generated/prisma/enums.js';
export declare class CreateUserDto {
    fullName: string;
    email: string;
    cpf: string;
    password: string;
    birthDate: string;
    phoneNumber: string;
    gender: Gender;
}
