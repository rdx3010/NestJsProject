import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateClientDto {
  @ApiProperty({ example: 'Acme Corp', required: false, description: 'Company name' })
  @IsOptional()
  @IsString()
  company?: string;
}
