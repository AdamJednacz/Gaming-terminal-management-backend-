import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class OrganizationPostSchema {
  @ApiProperty({ example: 'Alpha Gaming', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
  @ApiProperty({ example: '5252248481' })
  @IsString()
  @Matches(/^\d{10}$/, { message: 'NIP must contain exactly 10 digits' })
  nip: string;
}
