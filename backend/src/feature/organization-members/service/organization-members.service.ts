import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationMemberPatchSchema } from '../../../shared/schema/organization-member-patch.schema';
import { OrganizationMemberRepository } from '../repository/organization-members.repository';
import { OrganizationMemberModel } from '../../../shared/model/organization-member.model';
import { selectOrThrow } from '../../../shared/utils/select-or-throw';
import { UserRole } from '../../../shared/enums/users-role.enum';
import { UserRepository } from '../../user/user.repository';

@Injectable()
export class OrganizationMembersService {
  constructor(
    private readonly organizationMemberRepository: OrganizationMemberRepository,
    private readonly userRepository: UserRepository,
  ) {}
  async getOrganizationMembers(organizationId: number, search?: string) {
    const [members, total] =
      await this.organizationMemberRepository.searchMembers(
        organizationId,
        search,
      );
    return {
      items: members.map((member) =>
        OrganizationMemberModel.fromEntity(member),
      ),
      total,
    };
  }

  async getOrganizationMember(organizationId: number, memberId: number) {
    const member = await selectOrThrow(
      this.organizationMemberRepository.findById(organizationId, memberId),
      new NotFoundException('Member not found'),
    );
    return OrganizationMemberModel.fromEntity(member);
  }
  async editOrganizationMember(
    id: number,
    memberId: number,
    payload: OrganizationMemberPatchSchema,
  ): Promise<OrganizationMemberModel> {
    const member = await selectOrThrow(
      this.organizationMemberRepository.findById(id, memberId),
      new NotFoundException('Member not found'),
    );

    if (member.user.role === UserRole.ADMIN) {
      throw new ForbiddenException('Cannot change role of organization owner');
    }

    member.user.role = payload.role;
    await this.userRepository.save(member.user);

    return OrganizationMemberModel.fromEntity(member);
  }
  async removeOrganizationMember(id: number, memberId: number): Promise<void> {
    const member = await selectOrThrow(
      this.organizationMemberRepository.findById(id, memberId),
      new NotFoundException('Member not found'),
    );

    if (member.user.role === UserRole.ADMIN) {
      throw new ForbiddenException('Cannot remove organization owner');
    }

    await this.organizationMemberRepository.delete(member.id);
  }
}
