import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ProjectAssetDto {
  @ApiProperty({ example: 'https://example.com/asset1.png', description: 'URL of the asset' })
  @IsString()
  @IsNotEmpty()
  url!: string;

  @ApiProperty({ example: 'Design Mockup', description: 'Name/Label of the asset' })
  @IsString()
  @IsNotEmpty()
  name!: string;
}

export class CreateProjectDto {
  @ApiProperty({ example: 'Redesign Landing Page', description: 'Title of the project' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Complete revamp of the company homepage.', description: 'Detailed description' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 499.99, description: 'Price paid for the project' })
  @IsNumber()
  price!: number;

  @ApiProperty({ type: [ProjectAssetDto], required: false, description: 'Optional list of project assets' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectAssetDto)
  assets?: ProjectAssetDto[];

  @ApiProperty({ example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', required: false, description: 'Client UUID (only usable by ADMIN, default is first Client)' })
  @IsOptional()
  @IsUUID()
  clientId?: string;
}
