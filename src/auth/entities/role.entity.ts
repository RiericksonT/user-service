import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class RoleEntity {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string | null;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;

  constructor(partial: Record<string, unknown>) {
    Object.assign(this, partial);
  }
}
