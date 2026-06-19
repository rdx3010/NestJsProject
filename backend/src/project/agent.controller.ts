import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectService } from './project.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Agents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('agent')
export class AgentController {
  constructor(private readonly projectService: ProjectService) {}

  @Get('projects')
  @Roles(Role.AGENT)
  @ApiOperation({ summary: 'Get all projects assigned to the current agent' })
  @ApiResponse({ status: 200, description: 'Return list of assigned projects' })
  async getProjects(@GetUser() user: any) {
    return this.projectService.getAgentProjects(user);
  }
}
