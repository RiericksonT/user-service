import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
// Marcar rotas públicas que não precisam de JWT
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
