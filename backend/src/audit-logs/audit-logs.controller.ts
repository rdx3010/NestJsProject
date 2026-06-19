import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuditLogsService } from './audit-logs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { Permission } from '../common/enums/permission.enum';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_AUDIT_LOGS)
  @ApiOperation({ summary: 'Get all audit logs (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return list of audit logs' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by user ID' })
  @ApiQuery({ name: 'projectId', required: false, description: 'Filter by project ID' })
  @ApiQuery({ name: 'action', required: false, description: 'Filter by action type' })
  @ApiQuery({ name: 'limit', required: false, description: 'Limit number of results (default: 100)' })
  async findAll(
    @Query('userId') userId?: string,
    @Query('projectId') projectId?: string,
    @Query('action') action?: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditLogsService.findAll({
      userId,
      projectId,
      action,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  @Get('recent')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_AUDIT_LOGS)
  @ApiOperation({ summary: 'Get recent audit logs (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return recent audit logs' })
  @ApiQuery({ name: 'limit', required: false, description: 'Limit number of results (default: 10)' })
  async getRecentLogs(@Query('limit') limit?: string) {
    return this.auditLogsService.getRecentLogs(limit ? parseInt(limit) : 10);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_AUDIT_LOGS)
  @ApiOperation({ summary: 'Get a specific audit log by ID (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return the audit log' })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  async findOne(@Param('id') id: string) {
    return this.auditLogsService.findOne(id);
  }
}
