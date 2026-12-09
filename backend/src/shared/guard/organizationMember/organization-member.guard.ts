import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { OrganizationRepository } from '../../../feature/organization/repository/organization.repository';
import { CurrentUserModel } from '../../model/current-user.model';

@Injectable()
export class OrganizationMemberGuard implements CanActivate {
  constructor(
    private readonly organizationRepository: OrganizationRepository,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ user: CurrentUserModel; params: { id: number } }>();
    const organizationId = request.params.id;
    const userUuid = request.user.uuid;
    const isMember = await this.organizationRepository.isMember(
      Number(organizationId),
      userUuid,
    );
    if (!isMember) {
      throw new ForbiddenException('You do not have permission');
    }

    return isMember;
  }
}
