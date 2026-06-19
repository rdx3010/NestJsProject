import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AssignmentService } from './assignment.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { AcceptProjectDto } from './dto/accept-project.dto';
import { RejectProjectDto } from './dto/reject-project.dto';
import { ReassignProjectDto } from './dto/reassign-project.dto';
import { Role, ProjectStatus, NotificationStatus } from '@prisma/client';

@Injectable()
export class ProjectService {
  private readonly logger = new Logger(ProjectService.name);

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private assignmentService: AssignmentService,
  ) {}

  async create(dto: CreateProjectDto, reqUser: any) {
    let clientId = reqUser.clientId;

    if (reqUser.role === Role.ADMIN) {
      if (dto.clientId) {
        clientId = dto.clientId;
      } else {
        const firstClient = await this.prisma.client.findFirst();
        if (!firstClient) {
          throw new BadRequestException('No clients available in the system. Create a client first.');
        }
        clientId = firstClient.id;
      }
    }

    if (!clientId) {
      throw new BadRequestException('User is not associated with a client profile.');
    }

    const project = await this.prisma.project.create({
      data: {
        title: dto.title,
        description: dto.description,
        price: dto.price,
        clientId: clientId,
        status: ProjectStatus.CREATED,
        assets: dto.assets ? {
          create: dto.assets.map(asset => ({
            url: asset.url,
            name: asset.name,
          })),
        } : undefined,
      },
      include: {
        assets: true,
        client: {
          include: {
            user: {
              select: { name: true, email: true }
            }
          }
        }
      },
    });

    this.logger.log(`Project created: ${project.title} (${project.id})`);

    // Emit event: Project Created
    this.eventEmitter.emit('project.created', {
      projectId: project.id,
      title: project.title,
      clientId: project.clientId,
      userId: reqUser.id,
    });

    // Simulate payment success immediately for this evaluation
    this.eventEmitter.emit('payment.success', {
      projectId: project.id,
      price: project.price,
      clientId: project.clientId,
      userId: reqUser.id,
    });

    return project;
  }

  async accept(dto: AcceptProjectDto, reqUser: any) {
    const agentId = reqUser.agentId;
    if (!agentId) {
      throw new BadRequestException('User is not associated with an agent profile.');
    }

    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.status !== ProjectStatus.IN_QUEUE) {
      throw new BadRequestException('Project is not in the assignment queue');
    }

    // Update project state in a transaction
    const updatedProject = await this.prisma.$transaction(async (tx) => {
      // Re-fetch project inside transaction with a write lock (or just rely on the update condition)
      const currentProject = await tx.project.findUnique({
        where: { id: dto.projectId },
      });

      if (!currentProject || currentProject.status !== ProjectStatus.IN_QUEUE) {
        throw new BadRequestException('Project has already been accepted or assigned.');
      }

      return tx.project.update({
        where: { id: dto.projectId },
        data: {
          status: ProjectStatus.ASSIGNED,
          agentId: agentId,
        },
        include: {
          agent: {
            include: {
              user: {
                select: { name: true, email: true }
              }
            }
          }
        }
      });
    });

    // Clear timeout registry
    this.assignmentService.clearTimeout(dto.projectId);

    this.logger.log(`Project accepted: ${updatedProject.title} by agent ${reqUser.email}`);

    // Emit event
    this.eventEmitter.emit('project.accepted', {
      projectId: updatedProject.id,
      agentId: agentId,
      agentName: reqUser.name,
      userId: reqUser.id,
    });

    return updatedProject;
  }

  async reject(dto: RejectProjectDto, reqUser: any) {
    const agentId = reqUser.agentId;
    if (!agentId) {
      throw new BadRequestException('User is not associated with an agent profile.');
    }

    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.status !== ProjectStatus.IN_QUEUE) {
      throw new BadRequestException('Project is not in the assignment queue');
    }

    // Mark agent notification as dismissed/read
    await this.prisma.notification.updateMany({
      where: {
        projectId: dto.projectId,
        agentId: agentId,
      },
      data: {
        status: NotificationStatus.DISMISSED,
      },
    });

    this.logger.log(`Project rejected: ${project.title} by agent ${reqUser.email}`);

    // Emit event
    this.eventEmitter.emit('project.rejected', {
      projectId: project.id,
      agentId: agentId,
      agentName: reqUser.name,
      userId: reqUser.id,
    });

    return {
      message: 'Project notification dismissed/rejected successfully',
      projectId: project.id,
      agentId: agentId,
    };
  }

  async reassign(dto: ReassignProjectDto, reqUser: any) {
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const agent = await this.prisma.agent.findUnique({
      where: { id: dto.agentId },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    if (!agent) {
      throw new NotFoundException('Target agent not found');
    }

    const updatedProject = await this.prisma.project.update({
      where: { id: dto.projectId },
      data: {
        status: ProjectStatus.REASSIGNED,
        agentId: dto.agentId,
      },
      include: {
        agent: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    });

    // Clear timeout if project was in queue
    this.assignmentService.clearTimeout(dto.projectId);

    this.logger.log(`Project manually reassigned: ${updatedProject.title} to agent ${agent.user.email} by admin ${reqUser.email}`);

    // Emit event
    this.eventEmitter.emit('project.reassigned', {
      projectId: updatedProject.id,
      agentId: dto.agentId,
      agentName: agent.user.name,
      adminId: reqUser.id,
      adminName: reqUser.name,
    });

    return updatedProject;
  }

  async getAgentProjects(reqUser: any) {
    const agentId = reqUser.agentId;
    if (!agentId) {
      throw new BadRequestException('User is not associated with an agent profile.');
    }

    return this.prisma.project.findMany({
      where: {
        agentId: agentId,
      },
      include: {
        assets: true,
        client: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findAll(reqUser: any) {
    let where: any = {};

    // Clients can only see their own projects
    if (reqUser.role === 'CLIENT') {
      if (!reqUser.clientId) {
        throw new BadRequestException('User is not associated with a client profile.');
      }
      where.clientId = reqUser.clientId;
    }

    // Agents can only see their assigned projects
    if (reqUser.role === 'AGENT') {
      if (!reqUser.agentId) {
        throw new BadRequestException('User is not associated with an agent profile.');
      }
      where.agentId = reqUser.agentId;
    }

    return this.prisma.project.findMany({
      where,
      include: {
        assets: true,
        client: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        agent: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, reqUser: any) {
    let where: any = { id };

    // Clients can only see their own projects
    if (reqUser.role === 'CLIENT') {
      if (!reqUser.clientId) {
        throw new BadRequestException('User is not associated with a client profile.');
      }
      where.clientId = reqUser.clientId;
    }

    // Agents can only see their assigned projects
    if (reqUser.role === 'AGENT') {
      if (!reqUser.agentId) {
        throw new BadRequestException('User is not associated with an agent profile.');
      }
      where.agentId = reqUser.agentId;
    }

    const project = await this.prisma.project.findFirst({
      where,
      include: {
        assets: true,
        client: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        agent: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        notifications: true,
        auditLogs: {
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }
}
