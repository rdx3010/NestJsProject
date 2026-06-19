import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class RejectProjectDto {
  @ApiProperty({ example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', description: 'UUID of the project to reject' })
  @IsUUID()
  projectId!: string;
}
