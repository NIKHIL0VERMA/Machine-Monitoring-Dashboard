import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { MachineStatusService } from './machine-status.service';
import { MachinesModule } from '../machines/machines.module';

@Module({
  imports: [ScheduleModule.forRoot(), MachinesModule],
  providers: [MachineStatusService],
})
export class MachineStatusModule {}
