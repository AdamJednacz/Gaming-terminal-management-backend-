import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationModel } from '../../../shared/model/organization.model';
import { OrganizationRepository } from '../repository/organization.repository';
import { OrganizationPostSchema } from '../../../shared/schema/organization-post.schema';
import { CurrentUserModel } from '../../../shared/model/current-user.model';
import { UserRepository } from '../../user/user.repository';
import { OrganizationPatchSchema } from '../../../shared/schema/organization-patch.schema';
import { selectOrThrow } from '../../../shared/utils/select-or-throw';
import { Not } from 'typeorm';
import { OrganizationCodeService } from './organization-code.service';
import { OrganizationMemberRepository } from '../../organization-members/repository/organization-members.repository';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly organizationRepository: OrganizationRepository,
    private readonly organizationMemberRepository: OrganizationMemberRepository,
    private readonly userRepository: UserRepository,
    private readonly organizationCodeService: OrganizationCodeService,
  ) {}
  async getOrganization(organizationId: number): Promise<OrganizationModel> {
    const organization = await selectOrThrow(
      this.organizationRepository.findOne({
        where: { id: organizationId },
        relations: { admin: true, members: { user: true } },
      }),
      new NotFoundException('Organization not found'),
    );

    return OrganizationModel.fromEntity(organization);
  }

  async createOrganization(
    payload: OrganizationPostSchema,
    currentUser: CurrentUserModel,
  ): Promise<OrganizationModel> {
    const nameTaken = await this.organizationRepository.exists({
      where: { name: payload.name },
    });
    const nipTaken = await this.organizationRepository.exists({
      where: { nip: payload.nip },
    });
    const hasOrganization = await this.organizationRepository.exists({
      where: { admin: { uuid: currentUser.uuid } },
    });
    if (hasOrganization)
      throw new ConflictException('You already have an organization');

    if (nameTaken) {
      throw new ConflictException('This name is in use');
    }
    if (nipTaken) {
      throw new ConflictException('This nip is in use');
    }
    const user = await this.userRepository.selectByEmail(currentUser.email);
    if (!user) throw new NotFoundException('This user does not exist');
    const savedEntity = await this.organizationRepository.save(
      this.organizationRepository.create({
        name: payload.name,
        nip: payload.nip,
        admin: user,
        organizationCode:
          await this.organizationCodeService.generateUniqueCode(),
        organizationCodeExpiresAt: this.organizationCodeService.newExpiryDate(),
      }),
    );
    await this.organizationMemberRepository.save(
      this.organizationMemberRepository.create({
        organizationId: savedEntity.id,
        userUuid: user.uuid,
      }),
    );

    return OrganizationModel.fromEntity(savedEntity);
  }

  async editOrganization(id: number, payload: OrganizationPatchSchema) {
    const organizationEntity = await selectOrThrow(
      this.organizationRepository.findById(id),
      new NotFoundException('Organization not found'),
    );
    if (payload.name) {
      const nameTaken = await this.organizationRepository.exists({
        where: { name: payload.name, id: Not(id) },
      });
      if (nameTaken) throw new ConflictException('This name is in use');
    }

    if (payload.nip) {
      const nipTaken = await this.organizationRepository.exists({
        where: { nip: payload.nip, id: Not(id) },
      });
      if (nipTaken) throw new ConflictException('This nip is in use');
    }

    this.organizationRepository.merge(organizationEntity, payload);
    await this.organizationRepository.save(organizationEntity);

    return OrganizationModel.fromEntity(organizationEntity);
  }
}
