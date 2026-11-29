import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CurrentUserModel } from '../../model/current-user.model';
import { OrganizationRepository } from '../../../feature/organization/repository/organization.repository';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly organizationRepository: OrganizationRepository,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ user: CurrentUserModel; params: { id: number } }>();
    const user = request.user;
    const organizationId = request.params.id;
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
      select: { id: true, admin: { uuid: true } },
      relations: { admin: true },
    });
    if (!organization) throw new NotFoundException('Organization not found');
    if (organization.admin.uuid !== user.uuid) {
      throw new ForbiddenException('Only the organization admin can do this');
    }
    return true;
  }
}
