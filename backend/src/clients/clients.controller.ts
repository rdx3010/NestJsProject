import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { UpdateClientDto } from './dto/update-client.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { Permission } from '../common/enums/permission.enum';

@ApiTags('Clients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_CLIENTS)
  @ApiOperation({ summary: 'Get all clients (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return list of clients' })
  async findAll() {
    return this.clientsService.findAll();
  }

  @Get(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.VIEW_CLIENTS)
  @ApiOperation({ summary: 'Get a specific client by ID (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Return the client' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  async findOne(@Param('id') id: string) {
    return this.clientsService.findOne(id);
  }

  @Put(':id')
  @Roles('SUPER_ADMIN' as any, 'ADMIN' as any)
  @Permissions(Permission.MANAGE_CLIENTS)
  @ApiOperation({ summary: 'Update a client (Super Admin or Admin only)' })
  @ApiResponse({ status: 200, description: 'Client successfully updated' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  async update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
    return this.clientsService.update(id, updateClientDto);
  }
}
