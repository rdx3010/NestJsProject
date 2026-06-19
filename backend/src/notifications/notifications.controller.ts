import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Permission } from '../common/enums/permission.enum';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any, 'AGENT' as any)
  @Permissions(Permission.VIEW_NOTIFICATIONS)
  @ApiOperation({ summary: 'Get all notifications' })
  @ApiResponse({ status: 200, description: 'Return list of notifications' })
  @ApiQuery({ name: 'agentId', required: false, description: 'Filter by agent ID (Admin only)' })
  async findAll(@Query('agentId') agentId?: string) {
    return this.notificationsService.findAll(agentId);
  }

  @Get('unread-count')
  @Roles('AGENT' as any)
  @Permissions(Permission.VIEW_NOTIFICATIONS)
  @ApiOperation({ summary: 'Get unread notification count for current agent' })
  @ApiResponse({ status: 200, description: 'Return unread count' })
  async getUnreadCount(@GetUser() user: any) {
    return this.notificationsService.getUnreadCount(user.agentId);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any, 'AGENT' as any)
  @Permissions(Permission.VIEW_NOTIFICATIONS)
  @ApiOperation({ summary: 'Get a specific notification by ID' })
  @ApiResponse({ status: 200, description: 'Return the notification' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async findOne(@Param('id') id: string) {
    return this.notificationsService.findOne(id);
  }

  @Patch(':id/read')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any, 'AGENT' as any)
  @Permissions(Permission.MANAGE_NOTIFICATIONS)
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }
}
