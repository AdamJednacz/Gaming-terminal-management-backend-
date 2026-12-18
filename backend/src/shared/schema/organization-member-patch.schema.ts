import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { UserRole } from '../enums/users-role.enum';

export class OrganizationMemberPatchSchema {
  @ApiProperty({
    enum: [UserRole.OPERATOR, UserRole.TECHNICIAN],
    example: UserRole.TECHNICIAN,
  })
  @IsIn([UserRole.OPERATOR, UserRole.TECHNICIAN])
  role: UserRole;
}
