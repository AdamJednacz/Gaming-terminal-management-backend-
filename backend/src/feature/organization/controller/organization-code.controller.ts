import {
  Body,
  Controller,
  HttpStatus,
  Param,
  ParseIntPipe,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Endpoint } from '../../../shared/decorator/endpoint.decorator';
import { HttpMethod } from '../../../shared/enums/http-method.enum';
import { OrganizationCodeModel } from '../../../shared/model/organization-code.model';
import { OrganizationCodeService } from '../service/organization-code.service';
import type { Response } from 'express';
import { OrganizationCodePostSchema } from '../../../shared/schema/organization-code-post.schema';
import { CurrentUserModel } from '../../../shared/model/current-user.model';
import { CurrentUser } from '../../../shared/decorator/currentUser.decorator';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { OrganizationMemberGuard } from '../../../shared/guard/organizationMember/organization-member.guard';
@UseGuards(JwtAuthGuard)
@Controller('organization-code')
export class OrganizationCodeController {
  constructor(
    private readonly organizationCodeService: OrganizationCodeService,
  ) {}
  @Endpoint({
    method: HttpMethod.GET,
    path: 'get_code/:id',
    responseSchema: OrganizationCodeModel,
    description: 'GET organization code',
  })
  @UseGuards(OrganizationMemberGuard)
  async getOrganizationCode(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const responseObject =
      await this.organizationCodeService.getOrganizationCode(id);
    return res.send(responseObject);
  }

  @Endpoint({
    method: HttpMethod.POST,
    path: 'post_code',
    httpCode: HttpStatus.CREATED,
    bodySchema: OrganizationCodePostSchema,
    description:
      'Accepts organization code and assigns organization id to user',
  })
  async applyOrganizationCode(
    @Body() payload: OrganizationCodePostSchema,
    @CurrentUser() user: CurrentUserModel,
  ): Promise<void> {
    await this.organizationCodeService.acceptCode(payload.code, user);
  }
}
