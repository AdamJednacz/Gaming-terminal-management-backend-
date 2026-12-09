import { ApiProperty } from '@nestjs/swagger';

export class OrganizationCodeModel {
  @ApiProperty({ example: 'ABCD-1234' })
  code: string;
  @ApiProperty({ example: new Date() })
  expiresAt: Date;
  constructor(model: OrganizationCodeModel) {
    Object.assign(this, model);
  }
}
