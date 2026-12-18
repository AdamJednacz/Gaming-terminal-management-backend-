import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomInt } from 'crypto';
import { OrganizationRepository } from '../repository/organization.repository';
import { CurrentUserModel } from '../../../shared/model/current-user.model';
import { selectOrThrow } from '../../../shared/utils/select-or-throw';
import { OrganizationCodeModel } from '../../../shared/model/organization-code.model';
import { OrganizationMemberRepository } from '../../organization-members/repository/organization-members.repository';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ORGANIZATION_CODE_TTL_MS = 3 * 60 * 1000;

@Injectable()
export class OrganizationCodeService {
  constructor(
    private readonly organizationRepository: OrganizationRepository,
    private readonly organizationMemberRepository: OrganizationMemberRepository,
  ) {}

  async generateUniqueCode(): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = this.randomCode();
      const taken = await this.organizationRepository.exists({
        where: { organizationCode: code },
      });
      if (!taken) return code;
    }
    throw new InternalServerErrorException(
      'Could not generate organization code',
    );
  }

  newExpiryDate(): Date {
    return new Date(Date.now() + ORGANIZATION_CODE_TTL_MS);
  }
  isExpired(expiresAt: Date): boolean {
    return expiresAt.getTime() <= Date.now();
  }
  async isOrganizationCodeExpired(organizationId: number): Promise<boolean> {
    const organization = await selectOrThrow(
      this.organizationRepository.findOne({
        where: { id: organizationId },
        select: { id: true, organizationCodeExpiresAt: true },
      }),
      new NotFoundException('Organization not found'),
    );

    return this.isExpired(organization.organizationCodeExpiresAt);
  }
  private randomCode(): string {
    let code = '';
    for (let i = 0; i < 8; i++) code += ALPHABET[randomInt(ALPHABET.length)];
    return `${code.slice(0, 4)}-${code.slice(4)}`;
  }
  async getOrganizationCode(
    organizationId: number,
  ): Promise<OrganizationCodeModel> {
    const organization = await selectOrThrow(
      this.organizationRepository.findOne({
        where: { id: organizationId },
        select: {
          id: true,
          organizationCode: true,
          organizationCodeExpiresAt: true,
        },
      }),
      new NotFoundException('Organization not found'),
    );

    if (this.isExpired(organization.organizationCodeExpiresAt)) {
      organization.organizationCode = await this.generateUniqueCode();
      organization.organizationCodeExpiresAt = this.newExpiryDate();
      await this.organizationRepository.update(organizationId, {
        organizationCode: organization.organizationCode,
        organizationCodeExpiresAt: organization.organizationCodeExpiresAt,
      });
    }

    return {
      code: organization.organizationCode,
      expiresAt: organization.organizationCodeExpiresAt,
    };
  }
  async acceptCode(code: string, currentUser: CurrentUserModel): Promise<void> {
    if (
      await this.organizationMemberRepository.hasMembership(currentUser.uuid)
    ) {
      throw new ConflictException('User already belongs to an organization');
    }

    const organization = await selectOrThrow(
      this.organizationRepository.findOne({
        where: { organizationCode: code },
        select: { id: true, organizationCodeExpiresAt: true },
      }),
      new NotFoundException('Invalid organization code'),
    );

    if (this.isExpired(organization.organizationCodeExpiresAt)) {
      throw new NotFoundException('Invalid organization code');
    }

    await this.organizationMemberRepository.save(
      this.organizationMemberRepository.create({
        organizationId: organization.id,
        userUuid: currentUser.uuid,
      }),
    );
  }
}
