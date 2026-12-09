import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomInt } from 'crypto';
import { OrganizationRepository } from '../repository/organization.repository';
import { CurrentUserModel } from '../../../shared/model/current-user.model';
import { UserRepository } from '../../user/user.repository';
import { selectOrThrow } from '../../../shared/utils/select-or-throw';
import { OrganizationCodeModel } from '../../../shared/model/organization-code.model';
import { AuthService } from '../../auth/service/auth.service';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ORGANIZATION_CODE_TTL_MS = 3 * 60 * 1000;

@Injectable()
export class OrganizationCodeService {
  constructor(
    private readonly organizationRepository: OrganizationRepository,
    private readonly userRepository: UserRepository,
    private readonly authService: AuthService,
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
  async acceptCode(payload: string, currentUser: CurrentUserModel) {
    const organization = await this.organizationRepository.findOne({
      where: { organizationCode: payload },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (currentUser.organizationId) {
      throw new ConflictException('User already belongs to an organization');
    }
    if (await this.isOrganizationCodeExpired(organization.id)) {
      throw new NotFoundException('Organization code expired');
    }

    await this.userRepository.update(
      { uuid: currentUser.uuid },
      { organizationId: organization.id },
    );
  }
}
