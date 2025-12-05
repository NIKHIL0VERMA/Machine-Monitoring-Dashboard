import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MachinesModule } from './machines/machines.module';
import { ScheduleModule } from '@nestjs/schedule';
import { MachineStatusModule } from './machine-status/machine-status.module';
import { EventsGateway } from './events.gateway';

@Module({
  imports: [AuthModule, MachinesModule, ScheduleModule.forRoot(), MachineStatusModule],
  controllers: [AppController],
  providers: [AppService, EventsGateway],
})
export class AppModule {}
