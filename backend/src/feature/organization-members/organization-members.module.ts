import { Module } from '@nestjs/common';

import { OrganizationMembersController } from './controller/organization-members.controller';

import { OrganizationMembersService } from './service/organization-members.service';

@Module({
  controllers: [OrganizationMembersController],

  providers: [OrganizationMembersService],
})
export class OrganizationMembersModule {}
