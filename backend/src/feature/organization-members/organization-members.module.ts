import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationMembersController } from './controller/organization-members.controller';
import { OrganizationMembersService } from './service/organization-members.service';
import { OrganizationMemberEntity } from '../../entities/organization-member.entity';
import { OrganizationEntity } from '../../entities/organization.entity';
import { OrganizationRepository } from '../organization/repository/organization.repository';
import { AdminGuard } from '../../shared/guard/admin/admin.guard';
import { OrganizationMemberGuard } from '../../shared/guard/organizationMember/organization-member.guard';
import { OrganizationMemberRepository } from './repository/organization-members.repository';
import { UserRepository } from '../user/user.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrganizationMemberEntity, OrganizationEntity]),
  ],
  controllers: [OrganizationMembersController],
  providers: [
    OrganizationMembersService,
    OrganizationMemberRepository,
    UserRepository,
    OrganizationRepository,
    AdminGuard,
    OrganizationMemberGuard,
  ],
})
export class OrganizationMembersModule {}
