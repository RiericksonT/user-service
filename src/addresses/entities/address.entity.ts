import { Exclude, Expose } from 'class-transformer';
import { AddressType } from '../../../generated/prisma/enums.js';

@Exclude()
export class AddressEntity {
  @Expose()
  id!: string;

  @Expose()
  userId!: string;

  @Expose()
  street!: string;

  @Expose()
  number!: string;

  @Expose()
  complement!: string | null;

  @Expose()
  neighborhood!: string;

  @Expose()
  city!: string;

  @Expose()
  state!: string;

  @Expose()
  zipCode!: string;

  @Expose()
  country!: string;

  @Expose()
  reference!: string | null;

  @Expose()
  type!: AddressType;

  @Expose()
  isDefault!: boolean;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;

  constructor(partial: Record<string, unknown>) {
    Object.assign(this, partial);
  }
}
