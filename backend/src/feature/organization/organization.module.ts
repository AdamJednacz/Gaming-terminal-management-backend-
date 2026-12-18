import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity } from '../../entities/organization.entity';
import { OrganizationService } from './service/organization.service';
import { OrganizationController } from './controller/organization.controller';
import { OrganizationRepository } from './repository/organization.repository';
import { UserRepository } from '../user/user.repository';
import { OrganizationCodeService } from './service/organization-code.service';
import { OrganizationCodeController } from './controller/organization-code.controller';
import { AuthService } from '../auth/service/auth.service';
import { CryptoService } from '../../shared/service/crypto.service';
import { OrganizationMemberRepository } from '../organization-members/repository/organization-members.repository';

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationEntity])],
  providers: [
    OrganizationService,
    OrganizationRepository,
    UserRepository,
    OrganizationCodeService,
    AuthService,
    CryptoService,
    OrganizationMemberRepository,
  ],
  controllers: [OrganizationController, OrganizationCodeController],
})
export class OrganizationModule {}
