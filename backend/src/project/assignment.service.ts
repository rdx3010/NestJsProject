import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProjectStatus } from '@prisma/client';

@Injectable()
export class AssignmentService {
  private readonly logger = new Logger(AssignmentService.name);
  private timeouts = new Map<string, NodeJS.Timeout>();

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {}

  registerTimeout(projectId: string, delayMs: number) {
    this.clearTimeout(projectId);

    this.logger.log(`Registering auto-assignment timeout for project ${projectId} of ${delayMs}ms`);

    const timeoutId = setTimeout(async () => {
      try {
        await this.assignProjectRoundRobin(projectId);
      } catch (err: any) {
        this.logger.error(`Failed auto-assignment for project ${projectId}: ${err.message}`, err.stack);
      }
    }, delayMs);

    this.timeouts.set(projectId, timeoutId);
  }

  clearTimeout(projectId: string): boolean {
    const timeoutId = this.timeouts.get(projectId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.timeouts.delete(projectId);
      this.logger.log(`Cleared auto-assignment timeout for project ${projectId}`);
      return true;
    }
    return false;
  }

  async assignProjectRoundRobin(projectId: string) {
    this.timeouts.delete(projectId);

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      this.logger.warn(`Project ${projectId} not found for auto-assignment.`);
      return;
    }

    if (project.status !== ProjectStatus.IN_QUEUE) {
      this.logger.log(`Project ${projectId} status is ${project.status}, skipping auto-assignment.`);
      return;
    }

    this.logger.log(`Timeout expired for project ${projectId}. Triggering Round Robin assignment...`);

    // Fetch all available agents
    let agents = await this.prisma.agent.findMany({
      where: { isAvailable: true },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });

    if (agents.length === 0) {
      this.logger.warn('No agents marked as available. Attempting fallback to any agent.');
      agents = await this.prisma.agent.findMany({
        include: { user: true },
        orderBy: { createdAt: 'asc' },
      });
    }

    if (agents.length === 0) {
      this.logger.error('No agents registered in the system. Cannot auto-assign project.');
      return;
    }

    const state = await this.prisma.roundRobinState.findUnique({
      where: { id: 1 },
    });

    let nextAgent = agents[0];

    if (state && state.lastAgentId) {
      const lastIndex = agents.findIndex((a) => a.id === state.lastAgentId);
      if (lastIndex !== -1) {
        const nextIndex = (lastIndex + 1) % agents.length;
        nextAgent = agents[nextIndex];
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.project.update({
        where: { id: projectId },
        data: {
          status: ProjectStatus.ASSIGNED,
          agentId: nextAgent.id,
        },
      });

      await tx.roundRobinState.upsert({
        where: { id: 1 },
        update: { lastAgentId: nextAgent.id },
        create: { id: 1, lastAgentId: nextAgent.id },
      });
    });

    this.logger.log(`Project ${projectId} automatically assigned to Agent: ${nextAgent.user.email} (ID: ${nextAgent.id})`);

    this.eventEmitter.emit('project.auto_assigned', {
      projectId,
      agentId: nextAgent.id,
      agentName: nextAgent.user.name,
    });
  }
}
