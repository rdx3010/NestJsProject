import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [
      totalProjects,
      queuedProjects,
      assignedProjects,
      completedProjects,
      totalClients,
      totalAgents,
      availableAgents,
      totalAuditLogs,
      recentAuditLogs,
      activeQueue,
      revenueResult,
    ] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.project.count({ where: { status: ProjectStatus.IN_QUEUE } }),
      this.prisma.project.count({
        where: {
          status: { in: [ProjectStatus.ASSIGNED, ProjectStatus.REASSIGNED] },
        },
      }),
      this.prisma.project.count({ where: { status: ProjectStatus.COMPLETED } }),
      this.prisma.client.count(),
      this.prisma.agent.count(),
      this.prisma.agent.count({ where: { isAvailable: true } }),
      this.prisma.auditLog.count(),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: {
            select: { name: true, email: true, role: true },
          },
          project: {
            select: { title: true },
          },
        },
      }),
      this.prisma.project.findMany({
        where: { status: ProjectStatus.IN_QUEUE },
        include: {
          client: {
            include: {
              user: { select: { name: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.project.aggregate({
        _sum: {
          price: true,
        },
        where: {
          status: { in: [ProjectStatus.ASSIGNED, ProjectStatus.REASSIGNED, ProjectStatus.COMPLETED] },
        },
      }),
    ]);

    const revenue = revenueResult._sum.price || 0;

    return {
      summary: {
        totalProjects,
        queuedProjects,
        assignedProjects,
        completedProjects,
        totalClients,
        totalAgents,
        availableAgents,
        totalAuditLogs,
        revenue,
      },
      activeQueue,
      recentAuditLogs,
    };
  }
}
