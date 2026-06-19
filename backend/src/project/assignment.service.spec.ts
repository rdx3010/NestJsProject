import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentService } from './assignment.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProjectStatus } from '@prisma/client';

describe('AssignmentService', () => {
  let service: AssignmentService;
  let prisma: any;
  let eventEmitter: any;

  const mockPrismaService = {
    project: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    agent: {
      findMany: jest.fn(),
    },
    roundRobinState: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    $transaction: jest.fn((cb) => cb(mockPrismaService)),
  };

  const mockEventEmitter = {
    emit: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssignmentService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
      ],
    }).compile();

    service = module.get<AssignmentService>(AssignmentService);
    prisma = module.get<PrismaService>(PrismaService);
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('timeouts management', () => {
    it('should register and clear timeouts correctly', () => {
      jest.useFakeTimers();
      const assignSpy = jest.spyOn(service, 'assignProjectRoundRobin').mockResolvedValue(undefined);

      service.registerTimeout('project-1', 1000);
      expect(service.clearTimeout('project-1')).toBe(true);
      
      jest.advanceTimersByTime(1000);
      expect(assignSpy).not.toHaveBeenCalled();

      service.registerTimeout('project-2', 1000);
      jest.advanceTimersByTime(1000);
      expect(assignSpy).toHaveBeenCalledWith('project-2');

      jest.useRealTimers();
    });
  });

  describe('assignProjectRoundRobin', () => {
    it('should skip if project is not in queue', async () => {
      prisma.project.findUnique.mockResolvedValue({
        id: 'project-1',
        status: ProjectStatus.ASSIGNED,
      });

      await service.assignProjectRoundRobin('project-1');

      expect(prisma.agent.findMany).not.toHaveBeenCalled();
      expect(eventEmitter.emit).not.toHaveBeenCalled();
    });

    it('should assign to the first agent if no round robin state exists', async () => {
      prisma.project.findUnique.mockResolvedValue({
        id: 'project-1',
        status: ProjectStatus.IN_QUEUE,
      });

      const mockAgents = [
        { id: 'agent-1', isAvailable: true, user: { name: 'Agent 1', email: 'a1@webwork.com' } },
        { id: 'agent-2', isAvailable: true, user: { name: 'Agent 2', email: 'a2@webwork.com' } },
      ];
      prisma.agent.findMany.mockResolvedValue(mockAgents);
      prisma.roundRobinState.findUnique.mockResolvedValue(null);

      await service.assignProjectRoundRobin('project-1');

      expect(prisma.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { status: ProjectStatus.ASSIGNED, agentId: 'agent-1' },
      });
      expect(prisma.roundRobinState.upsert).toHaveBeenCalledWith({
        where: { id: 1 },
        update: { lastAgentId: 'agent-1' },
        create: { id: 1, lastAgentId: 'agent-1' },
      });
      expect(eventEmitter.emit).toHaveBeenCalledWith('project.auto_assigned', {
        projectId: 'project-1',
        agentId: 'agent-1',
        agentName: 'Agent 1',
      });
    });

    it('should assign to the next agent in sequence (Round Robin)', async () => {
      prisma.project.findUnique.mockResolvedValue({
        id: 'project-1',
        status: ProjectStatus.IN_QUEUE,
      });

      const mockAgents = [
        { id: 'agent-1', isAvailable: true, user: { name: 'Agent 1', email: 'a1@webwork.com' } },
        { id: 'agent-2', isAvailable: true, user: { name: 'Agent 2', email: 'a2@webwork.com' } },
        { id: 'agent-3', isAvailable: true, user: { name: 'Agent 3', email: 'a3@webwork.com' } },
      ];
      prisma.agent.findMany.mockResolvedValue(mockAgents);
      prisma.roundRobinState.findUnique.mockResolvedValue({
        id: 1,
        lastAgentId: 'agent-1',
      });

      await service.assignProjectRoundRobin('project-1');

      expect(prisma.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { status: ProjectStatus.ASSIGNED, agentId: 'agent-2' },
      });
      expect(prisma.roundRobinState.upsert).toHaveBeenCalledWith({
        where: { id: 1 },
        update: { lastAgentId: 'agent-2' },
        create: { id: 1, lastAgentId: 'agent-2' },
      });
      expect(eventEmitter.emit).toHaveBeenCalledWith('project.auto_assigned', {
        projectId: 'project-1',
        agentId: 'agent-2',
        agentName: 'Agent 2',
      });
    });

    it('should wrap around to the first agent if last agent was the last in list', async () => {
      prisma.project.findUnique.mockResolvedValue({
        id: 'project-1',
        status: ProjectStatus.IN_QUEUE,
      });

      const mockAgents = [
        { id: 'agent-1', isAvailable: true, user: { name: 'Agent 1', email: 'a1@webwork.com' } },
        { id: 'agent-2', isAvailable: true, user: { name: 'Agent 2', email: 'a2@webwork.com' } },
      ];
      prisma.agent.findMany.mockResolvedValue(mockAgents);
      prisma.roundRobinState.findUnique.mockResolvedValue({
        id: 1,
        lastAgentId: 'agent-2',
      });

      await service.assignProjectRoundRobin('project-1');

      expect(prisma.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { status: ProjectStatus.ASSIGNED, agentId: 'agent-1' },
      });
      expect(prisma.roundRobinState.upsert).toHaveBeenCalledWith({
        where: { id: 1 },
        update: { lastAgentId: 'agent-1' },
        create: { id: 1, lastAgentId: 'agent-1' },
      });
    });
  });
});
