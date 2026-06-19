import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'newuser@webwork.com', description: 'User email address' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'password123', description: 'User password (min 6 characters)' })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ example: 'New User Name', description: 'User full name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: Role, example: Role.AGENT, description: 'User role (ADMIN, CLIENT, AGENT)' })
  @IsEnum(Role)
  role!: Role;

  @ApiProperty({ example: 'Acme Corp', required: false, description: 'Company name - only used if role is CLIENT' })
  @IsOptional()
  @IsString()
  company?: string;
}
