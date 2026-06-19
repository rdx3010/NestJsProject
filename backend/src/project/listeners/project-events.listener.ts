import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { AssignmentService } from '../assignment.service';
import { ConfigService } from '@nestjs/config';
import { ProjectStatus } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ProjectEventsListener {
  private readonly logger = new Logger(ProjectEventsListener.name);

  constructor(
    private prisma: PrismaService,
    private assignmentService: AssignmentService,
    private configService: ConfigService,
    private eventEmitter: EventEmitter2,
  ) {}

  @OnEvent('project.created')
  async handleProjectCreated(payload: any) {
    this.logger.log(`Event [project.created] received for project ${payload.projectId}`);
    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_CREATED',
        projectId: payload.projectId,
        userId: payload.userId,
        details: `Project "${payload.title}" created.`,
      },
    });
  }

  @OnEvent('payment.success')
  async handlePaymentSuccess(payload: any) {
    this.logger.log(`Event [payment.success] received for project ${payload.projectId}`);

    await this.prisma.project.update({
      where: { id: payload.projectId },
      data: { status: ProjectStatus.IN_QUEUE },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_PAYMENT_SUCCESS',
        projectId: payload.projectId,
        userId: payload.userId,
        details: `Payment of $${payload.price} successful. Project entered assignment queue.`,
      },
    });

    this.eventEmitter.emit('project.queued', {
      projectId: payload.projectId,
    });
  }

  @OnEvent('project.queued')
  async handleProjectQueued(payload: any) {
    this.logger.log(`Event [project.queued] received for project ${payload.projectId}`);

    const project = await this.prisma.project.findUnique({
      where: { id: payload.projectId },
    });

    if (!project) return;

    const availableAgents = await this.prisma.agent.findMany({
      where: { isAvailable: true },
      include: { user: true },
    });

    if (availableAgents.length > 0) {
      await this.prisma.notification.createMany({
        data: availableAgents.map(agent => ({
          projectId: payload.projectId,
          agentId: agent.id,
          message: `New project available: "${project.title}". Accept before it is assigned.`,
        })),
      });
      this.logger.log(`Notified ${availableAgents.length} agents for project ${payload.projectId}`);
    } else {
      this.logger.warn(`No available agents found to notify for project ${payload.projectId}`);
    }

    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_QUEUED',
        projectId: payload.projectId,
        details: `Project placed in assignment queue. Notified ${availableAgents.length} available agents.`,
      },
    });

    const timeoutMs = Number(this.configService.get<string>('ASSIGNMENT_TIMEOUT_MS')) || 30000;
    this.assignmentService.registerTimeout(payload.projectId, timeoutMs);
  }

  @OnEvent('project.accepted')
  async handleProjectAccepted(payload: any) {
    this.logger.log(`Event [project.accepted] received for project ${payload.projectId} accepted by agent ${payload.agentId}`);
    
    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_ACCEPTED',
        projectId: payload.projectId,
        userId: payload.userId,
        details: `Project accepted and assigned to agent ${payload.agentName}.`,
      },
    });
  }

  @OnEvent('project.rejected')
  async handleProjectRejected(payload: any) {
    this.logger.log(`Event [project.rejected] received for project ${payload.projectId} rejected by agent ${payload.agentId}`);
    
    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_REJECTED',
        projectId: payload.projectId,
        userId: payload.userId,
        details: `Project notification dismissed/rejected by agent ${payload.agentName}.`,
      },
    });
  }

  @OnEvent('project.reassigned')
  async handleProjectReassigned(payload: any) {
    this.logger.log(`Event [project.reassigned] received for project ${payload.projectId} reassigned to agent ${payload.agentId}`);
    
    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_REASSIGNED',
        projectId: payload.projectId,
        userId: payload.adminId,
        details: `Project manually reassigned to agent ${payload.agentName} by Admin ${payload.adminName}.`,
      },
    });
  }

  @OnEvent('project.auto_assigned')
  async handleProjectAutoAssigned(payload: any) {
    this.logger.log(`Event [project.auto_assigned] received for project ${payload.projectId} auto-assigned to agent ${payload.agentId}`);
    
    await this.prisma.auditLog.create({
      data: {
        action: 'PROJECT_AUTO_ASSIGNED',
        projectId: payload.projectId,
        details: `Timeout expired. Project automatically assigned to agent ${payload.agentName} via Round Robin.`,
      },
    });
  }
}
