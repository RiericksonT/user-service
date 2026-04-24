import { IsUUID } from 'class-validator';

export class ChangeRoleDto {
  @IsUUID('4', { message: 'roleId deve ser um UUID válido' })
  roleId: string;
}
