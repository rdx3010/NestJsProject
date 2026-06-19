import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectService } from './project.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { AcceptProjectDto } from './dto/accept-project.dto';
import { RejectProjectDto } from './dto/reject-project.dto';
import { ReassignProjectDto } from './dto/reassign-project.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { Permission } from '../common/enums/permission.enum';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('project')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post('create')
  @Roles('CLIENT' as any, 'ADMIN' as any)
  @Permissions(Permission.CREATE_PROJECT)
  @ApiOperation({ summary: 'Create a new project (Client or Admin only)' })
  @ApiResponse({ status: 201, description: 'Project successfully created and payment simulated' })
  async create(@Body() createProjectDto: CreateProjectDto, @GetUser() user: any) {
    return this.projectService.create(createProjectDto, user);
  }

  @Get()
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any, 'CLIENT' as any, 'AGENT' as any)
  @Permissions(Permission.READ_PROJECT)
  @ApiOperation({ summary: 'Get all projects' })
  @ApiResponse({ status: 200, description: 'Return list of projects' })
  async findAll(@GetUser() user: any) {
    return this.projectService.findAll(user);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any, 'CLIENT' as any, 'AGENT' as any)
  @Permissions(Permission.READ_PROJECT)
  @ApiOperation({ summary: 'Get a specific project by ID' })
  @ApiResponse({ status: 200, description: 'Return the project' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async findOne(@Param('id') id: string, @GetUser() user: any) {
    return this.projectService.findOne(id, user);
  }

  @Post('accept')
  @Roles('AGENT' as any)
  @Permissions(Permission.ASSIGN_PROJECT)
  @ApiOperation({ summary: 'Accept a project in the queue (Agent only)' })
  @ApiResponse({ status: 200, description: 'Project successfully assigned to the agent' })
  @ApiResponse({ status: 400, description: 'Project is already assigned or not in queue' })
  async accept(@Body() acceptProjectDto: AcceptProjectDto, @GetUser() user: any) {
    return this.projectService.accept(acceptProjectDto, user);
  }

  @Post('reject')
  @Roles('AGENT' as any)
  @Permissions(Permission.ASSIGN_PROJECT)
  @ApiOperation({ summary: 'Reject/Dismiss a project notification (Agent only)' })
  @ApiResponse({ status: 200, description: 'Notification successfully dismissed' })
  async reject(@Body() rejectProjectDto: RejectProjectDto, @GetUser() user: any) {
    return this.projectService.reject(rejectProjectDto, user);
  }

  @Post('reassign')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.REASSIGN_PROJECT)
  @ApiOperation({ summary: 'Manually reassign a project to a specific agent (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Project successfully reassigned' })
  async reassign(@Body() reassignProjectDto: ReassignProjectDto, @GetUser() user: any) {
    return this.projectService.reassign(reassignProjectDto, user);
  }
}
