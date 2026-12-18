import { ApiProperty } from '@nestjs/swagger';
import { InternalServerErrorException } from '@nestjs/common';
import { UserModel } from './user.model';
import { OrganizationMemberEntity } from '../../entities/organization-member.entity';
import { UserRole } from '../enums/users-role.enum';

export class OrganizationMemberModel {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ type: () => UserModel })
  user: UserModel;

  @ApiProperty({ example: false })
  isAdmin: boolean;

  @ApiProperty({ example: new Date() })
  createdAt: Date;

  @ApiProperty({ example: new Date() })
  updatedAt: Date;

  constructor(model: OrganizationMemberModel) {
    Object.assign(this, model);
  }

  static fromEntity(entity: OrganizationMemberEntity): OrganizationMemberModel {
    if (!entity.user) {
      throw new InternalServerErrorException('Missing relation: user');
    }
    return new OrganizationMemberModel({
      id: entity.id,
      user: new UserModel({
        ...UserModel.fromEntity(entity.user),
        organizationId: entity.organizationId,
      }),
      isAdmin: entity.user.role === UserRole.ADMIN,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
