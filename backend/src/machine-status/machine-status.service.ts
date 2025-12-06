import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { MachinesService } from '../machines/machines.service';
import { prisma } from '../lib/prisma';

@Injectable()
export class MachineStatusService {
  private readonly logger = new Logger(MachineStatusService.name);

  constructor(private readonly machinesService: MachinesService) {}

  @Interval(parseInt(process.env.MACHINE_STATUS_CHECK_INTERVAL_MS || '10000', 10))
  async handleMachineStatus() {
    this.logger.debug('Checking machine statuses...');

    const machines = await prisma.machine.findMany();
    const IDLE_THRESHOLD_MINUTES = parseInt(process.env.IDLE_THRESHOLD_MINUTES || '2', 10);
    const STOPPED_THRESHOLD_MINUTES = parseInt(process.env.STOPPED_THRESHOLD_MINUTES || '5', 10);

    for (const machine of machines) {
      const now = new Date();
      const updatedAt = new Date(machine.updatedAt);
      const minutesSinceUpdate = (now.getTime() - updatedAt.getTime()) / (1000 * 60);

      if (machine.status === 'Running' && minutesSinceUpdate >= IDLE_THRESHOLD_MINUTES) {
        await prisma.$transaction([
          prisma.machine.update({
            where: { id: machine.id },
            data: { status: 'Idle' },
          }),
        ]);
        this.logger.warn(`Machine ${machine.name} (ID: ${machine.id}) set to Idle.`);
      } else if (machine.status === 'Idle' && minutesSinceUpdate >= STOPPED_THRESHOLD_MINUTES) {
        await prisma.$transaction([
          prisma.machine.update({
            where: { id: machine.id },
            data: { status: 'Stopped' },
          }),
        ]);
        this.logger.error(`Machine ${machine.name} (ID: ${machine.id}) set to Stopped.`);
      }
    }
  }
}
