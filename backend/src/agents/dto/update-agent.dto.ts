import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsBoolean } from 'class-validator';

export class UpdateAgentDto {
  @ApiProperty({ example: true, required: false, description: 'Agent availability status' })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
