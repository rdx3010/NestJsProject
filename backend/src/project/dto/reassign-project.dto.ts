import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ReassignProjectDto {
  @ApiProperty({ example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', description: 'UUID of the project' })
  @IsUUID()
  projectId!: string;

  @ApiProperty({ example: 'b0ffcc88-8b0b-3ef7-aa6d-5bb8bd280a00', description: 'UUID of the Agent to assign to' })
  @IsUUID()
  agentId!: string;
}
