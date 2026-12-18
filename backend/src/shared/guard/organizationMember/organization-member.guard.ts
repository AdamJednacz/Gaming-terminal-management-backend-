import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { CurrentUserModel } from '../../model/current-user.model';
import { OrganizationMemberRepository } from '../../../feature/organization-members/repository/organization-members.repository';

@Injectable()
export class OrganizationMemberGuard implements CanActivate {
  constructor(
    private readonly organizationMembersRepository: OrganizationMemberRepository,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ user: CurrentUserModel; params: { id: number } }>();
    const organizationId = request.params.id;
    const userUuid = request.user.uuid;
    const isMember = await this.organizationMembersRepository.isMember(
      Number(organizationId),
      userUuid,
    );
    if (!isMember) {
      throw new ForbiddenException('You do not have permission');
    }

    return isMember;
  }
}
