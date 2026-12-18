import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrganizationEntity } from '../../entities/organization.entity';
import { UserModel } from './user.model';
import { OrganizationMemberModel } from './organization-member.model';
import { UserRole } from '../enums/users-role.enum';

export class OrganizationModel {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Alpha Gaming' })
  name: string;

  @ApiProperty({ example: '1234567890' })
  nip: string;

  @ApiPropertyOptional({
    type: () => UserModel,
    example: {
      uuid: '6cfb9f1d-5262-4b87-945a-cb6eae574eb6',
      email: 'john.doe@domain1.com',
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.ADMIN,
    },
  })
  admin?: UserModel;

  @ApiPropertyOptional({ type: () => [OrganizationMemberModel] })
  members?: OrganizationMemberModel[];

  @ApiProperty({ example: new Date() })
  createdAt: Date;

  @ApiProperty({ example: new Date() })
  updatedAt: Date;

  constructor(model: OrganizationModel) {
    Object.assign(this, model);
  }

  static fromEntity(entity: OrganizationEntity): OrganizationModel {
    return new OrganizationModel({
      id: entity.id,
      name: entity.name,
      nip: entity.nip,
      admin: entity.admin
        ? new UserModel({
            ...UserModel.fromEntity(entity.admin),
            organizationId: entity.id,
          })
        : undefined,
      members: entity.members
        ? entity.members.map((member) =>
            OrganizationMemberModel.fromEntity(member),
          )
        : undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
