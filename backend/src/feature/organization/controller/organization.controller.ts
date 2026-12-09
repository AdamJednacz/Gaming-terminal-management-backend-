import {
  Body,
  Controller,
  HttpStatus,
  Param,
  ParseIntPipe,
  Res,
  UseGuards,
} from '@nestjs/common';
import { HttpMethod } from '../../../shared/enums/http-method.enum';
import { Endpoint } from '../../../shared/decorator/endpoint.decorator';
import { Paths } from '../../../shared/enums/path.enums';
import type { Response } from 'express';

import { OrganizationModel } from '../../../shared/model/organization.model';
import type { ApiResponse } from '../../../shared/types/api-response.type';
import { OrganizationService } from '../service/organization.service';
import { OrganizationPostSchema } from '../../../shared/schema/organization-post.schema';
import { CurrentUser } from '../../../shared/decorator/currentUser.decorator';
import { CurrentUserModel } from '../../../shared/model/current-user.model';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { UserRole } from '../../../shared/enums/users-role.enum';
import { Roles } from '../../../shared/decorator/userRole.decorator';
import { RoleGuard } from '../../../shared/guard/role/role.guard';
import { OrganizationPatchSchema } from '../../../shared/schema/organization-patch.schema';
import { AdminGuard } from '../../../shared/guard/admin/admin.guard';
import { OrganizationMemberGuard } from '../../../shared/guard/organizationMember/organization-member.guard';

@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}
  @UseGuards(OrganizationMemberGuard)
  @Endpoint({
    method: HttpMethod.GET,
    path: Paths.ORGANIZATION_GET,
    responseSchema: OrganizationModel,
    description: 'GET organization data',
  })
  async getOrganizationData(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ): ApiResponse<OrganizationModel> {
    const responseObject = await this.organizationService.getOrganization(id);
    return res.send(responseObject);
  }

  @Roles(UserRole.ADMIN)
  @Endpoint({
    method: HttpMethod.POST,
    path: Paths.ORGANIZATION_CREATE,
    httpCode: HttpStatus.CREATED,
    bodySchema: OrganizationPostSchema,
    responseSchema: OrganizationModel,
    description: 'Creates new organization',
  })
  async createOrganization(
    @Body() payload: OrganizationPostSchema,
    @Res() res: Response,
    @CurrentUser() user: CurrentUserModel,
  ): ApiResponse<OrganizationModel> {
    const responseObject = await this.organizationService.createOrganization(
      payload,
      user,
    );
    return res.send(responseObject);
  }

  @UseGuards(AdminGuard)
  @Endpoint({
    method: HttpMethod.PATCH,
    path: Paths.ORGANIZATION_PATCH,
    bodySchema: OrganizationPatchSchema,
    responseSchema: OrganizationModel,
    description: 'Edit organization',
  })
  async editOrganization(
    @Body() payload: OrganizationPatchSchema,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const responseObject = await this.organizationService.editOrganization(
      id,
      payload,
    );
    return res.send(responseObject);
  }
}
