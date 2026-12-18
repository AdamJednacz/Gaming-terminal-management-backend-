import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Endpoint } from '../../../shared/decorator/endpoint.decorator';
import { HttpMethod } from '../../../shared/enums/http-method.enum';
import { OrganizationMemberModel } from '../../../shared/model/organization-member.model';
import { OrganizationMembersService } from '../service/organization-members.service';
import type { ApiResponse } from '../../../shared/types/api-response.type';
import type { Response } from 'express';
import { OrganizationMemberPatchSchema } from '../../../shared/schema/organization-member-patch.schema';
import { OrganizationMemberGuard } from '../../../shared/guard/organizationMember/organization-member.guard';
import { AdminGuard } from '../../../shared/guard/admin/admin.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { ApiQuery } from '@nestjs/swagger';

@Controller('organization-members')
@UseGuards(JwtAuthGuard, OrganizationMemberGuard, AdminGuard)
export class OrganizationMembersController {
  constructor(
    private readonly organizationMembersService: OrganizationMembersService,
  ) {}
  @Endpoint({
    method: HttpMethod.GET,
    path: ':id',
    responseSchema: OrganizationMemberModel,
    isArray: true,
    description: 'GET organization members list',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
  })
  async getOrganizationMembers(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
    @Query('search') search?: string,
  ): ApiResponse<OrganizationMemberModel[]> {
    const responseObject =
      await this.organizationMembersService.getOrganizationMembers(id, search);
    return res.send(responseObject);
  }

  @Endpoint({
    method: HttpMethod.GET,
    path: ':id/:memberId',
    responseSchema: OrganizationMemberModel,
    description: 'GET organization member info',
  })
  async getOrganizationMember(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ): ApiResponse<OrganizationMemberModel> {
    const responseObject =
      await this.organizationMembersService.getOrganizationMember(id, memberId);
    return res.send(responseObject);
  }
  @Endpoint({
    method: HttpMethod.PATCH,
    path: ':id/:memberId',
    responseSchema: OrganizationMemberModel,
    description: 'PATCH edit organization member info',
  })
  async editOrganizationMember(
    @Res() res: Response,
    @Body() payload: OrganizationMemberPatchSchema,
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ): ApiResponse<OrganizationMemberModel> {
    const responseObject =
      await this.organizationMembersService.editOrganizationMember(
        id,
        memberId,
        payload,
      );
    return res.send(responseObject);
  }

  @Endpoint({
    method: HttpMethod.DELETE,
    path: ':id/:memberId',
    responseSchema: OrganizationMemberModel,
    description: 'DELETE remove organization member info',
  })
  async deleteOrganizationMember(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ): ApiResponse<void> {
    const responseObject =
      await this.organizationMembersService.removeOrganizationMember(
        id,
        memberId,
      );
    return res.send(responseObject);
  }
}
