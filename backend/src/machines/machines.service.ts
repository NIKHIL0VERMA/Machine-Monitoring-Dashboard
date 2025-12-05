import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { prisma } from '../lib/prisma';
import type { Machine as MachineModel } from '../generated/prisma/client';
import { EventsGateway } from '../events.gateway';

type MachineWithHistory = MachineModel & {
  history?: MachineModel[];
};

@Injectable()
export class MachinesService {
  constructor(@Inject(forwardRef(() => EventsGateway)) private readonly eventsGateway: EventsGateway) {}

  async getAll(): Promise<MachineModel[]> {
    return prisma.machine.findMany();
  }

  async getById(id: number, startTime?: Date, endTime?: Date): Promise<MachineWithHistory> {
    const mach = await prisma.machine.findUnique({ where: { id } });
    if (!mach) throw new NotFoundException('Machine not found');

    if (startTime && endTime) {
      const history = await prisma.machine.findMany({
        where: {
          id: id,
          updatedAt: {
            gte: startTime,
            lte: endTime,
          } as any,
        },
        orderBy: {
          updatedAt: 'asc',
        },
      });
      return { ...mach, history };
    }
    return mach;
  }

  async update(id: number, fields: Partial<MachineModel>): Promise<MachineModel> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundException('Machine not found');
    const updatedMachine = await prisma.machine.update({ where: { id }, data: { ...fields, status: 'Running' } });
    this.eventsGateway.broadcastMachineUpdate(updatedMachine);
    return updatedMachine;
  }
}
