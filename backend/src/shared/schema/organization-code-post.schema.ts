import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class OrganizationCodePostSchema {
  @ApiProperty({ example: 'ABCD-1234', required: true })
  @IsString()
  @IsNotEmpty()
  code: string;
}
