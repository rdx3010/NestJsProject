import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AgentsService } from './agents.service';
import { UpdateAgentDto } from './dto/update-agent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { Permission } from '../common/enums/permission.enum';

@ApiTags('Agents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_AGENTS)
  @ApiOperation({ summary: 'Get all agents (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return list of agents' })
  async findAll() {
    return this.agentsService.findAll();
  }

  @Get('available')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_AGENTS)
  @ApiOperation({ summary: 'Get all available agents (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return list of available agents' })
  async getAvailableAgents() {
    return this.agentsService.getAvailableAgents();
  }

  @Get(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_AGENTS)
  @ApiOperation({ summary: 'Get a specific agent by ID (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return the agent' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  async findOne(@Param('id') id: string) {
    return this.agentsService.findOne(id);
  }

  @Put(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.MANAGE_AGENTS)
  @ApiOperation({ summary: 'Update an agent (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Agent successfully updated' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  async update(@Param('id') id: string, @Body() updateAgentDto: UpdateAgentDto) {
    return this.agentsService.update(id, updateAgentDto);
  }
}
