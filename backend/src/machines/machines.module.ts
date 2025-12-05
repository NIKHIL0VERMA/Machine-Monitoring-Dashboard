import { Module } from '@nestjs/common';
import { MachinesController } from './machines.controller';
import { MachinesService } from './machines.service';
import { EventsGateway } from '../events.gateway';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [MachinesController],
  providers: [MachinesService, EventsGateway],
  exports: [MachinesService],
})
export class MachinesModule {}
