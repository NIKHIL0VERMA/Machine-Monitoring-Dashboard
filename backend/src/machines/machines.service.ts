import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { prisma } from '../lib/prisma';
import type { Machine, MachineHistory } from '../generated/prisma/client';
import { EventsGateway } from '../events.gateway';


type TimeRange = 'live' | '24h' | '1w' | '1m';

type MachineWithHistory = Machine & { history?: MachineHistory[] };

@Injectable()
export class MachinesService {
  constructor(@Inject(forwardRef(() => EventsGateway)) private readonly eventsGateway: EventsGateway) {}

  async getAll(): Promise<Machine[]> {
    return prisma.machine.findMany();
  }

  async getById(id: number, timeRange: TimeRange = 'live'): Promise<MachineWithHistory> {
    const mach = await prisma.machine.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        status: true,
        temperature: true,
        energyConsumption: true,
        updatedAt: true,
        createdAt: true,
      }
    });

    if (!mach) throw new NotFoundException('Machine not found');

    const { start, end } = this.getTimeRangeWindow(timeRange);

    let history: MachineHistory[] = [];

    if (timeRange === '24h') {
      const rawAggregatedHistory: any[] = await prisma.$queryRaw`
        SELECT
          strftime('%Y-%m-%d %H:00:00.000Z', recordedAt) as recordedAt,
          AVG(temperature) as temperature,
          AVG(energyConsumption) as energyConsumption
        FROM
          MachineHistory
        WHERE
          machineId = ${id} AND
          recordedAt >= ${start.toISOString()} AND
          recordedAt <= ${end.toISOString()}
        GROUP BY
          strftime('%Y-%m-%d %H', recordedAt)
        ORDER BY
          recordedAt ASC
      `;

      history = rawAggregatedHistory.map(item => ({
        id: -1, // Virtual ID
        machineId: id,
        temperature: Math.round(item.temperature),
        energyConsumption: Math.round(item.energyConsumption),
        recordedAt: new Date(item.recordedAt),
      }));

    } else if (timeRange === '1w' || timeRange === '1m') {
      const rawAggregatedHistory: any[] = await prisma.$queryRaw`
        SELECT
          strftime('%Y-%m-%d 00:00:00.000Z', recordedAt) as recordedAt,
          AVG(temperature) as temperature,
          AVG(energyConsumption) as energyConsumption
        FROM
          MachineHistory
        WHERE
          machineId = ${id} AND
          recordedAt >= ${start.toISOString()} AND
          recordedAt <= ${end.toISOString()}
        GROUP BY
          strftime('%Y-%m-%d', recordedAt)
        ORDER BY
          recordedAt ASC
      `;

      history = rawAggregatedHistory.map(item => ({
        id: -1, // Virtual ID
        machineId: id,
        temperature: Math.round(item.temperature),
        energyConsumption: Math.round(item.energyConsumption),
        recordedAt: new Date(item.recordedAt),
      }));
    } else {
      history = await prisma.machineHistory.findMany({
        where: {
          machineId: id,
          recordedAt: { gte: start, lte: end },
        },
        orderBy: { recordedAt: 'asc' },
      });
    }

    return { ...mach, history };
  }

  private getTimeRangeWindow(range: TimeRange) {
    const end = new Date();
    let start = new Date();

    const ranges: Record<TimeRange, number> = {
      live: 5 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '1w': 7 * 24 * 60 * 60 * 1000,
      '1m': 30 * 24 * 60 * 60 * 1000,
    };

    start = new Date(end.getTime() - ranges[range]);
    return { start, end };
  }

  async update(id: number, fields: Partial<Omit<Machine, 'status'>>): Promise<Machine> {
    const existing = await prisma.machine.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Machine not found');

    const [updated] = await prisma.$transaction([
      prisma.machine.update({
        where: { id },
        data: { ...fields, status: 'Running' },
      }),
      prisma.machineHistory.create({
        data: {
          machineId: id,
          temperature: fields.temperature ?? existing.temperature,
          energyConsumption: fields.energyConsumption ?? existing.energyConsumption,
        },
      }),
    ]);

    this.eventsGateway.broadcastMachineUpdate(updated);
    return updated;
  }
}
