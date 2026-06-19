import { Module } from '@nestjs/common';
import { ProjectService } from './project.service';
import { AssignmentService } from './assignment.service';
import { ProjectController } from './project.controller';
import { AgentController } from './agent.controller';
import { ProjectEventsListener } from './listeners/project-events.listener';

@Module({
  providers: [ProjectService, AssignmentService, ProjectEventsListener],
  controllers: [ProjectController, AgentController],
  exports: [ProjectService, AssignmentService],
})
export class ProjectModule {}
