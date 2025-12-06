import { Test, TestingModule } from '@nestjs/testing';
import { MachinesService } from './machines.service';
import { prisma } from '../lib/prisma';
import { NotFoundException } from '@nestjs/common';
import { EventsGateway } from '../events.gateway';

// Mock the prisma client
jest.mock('../lib/prisma', () => ({
  prisma: {
    machine: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    machineHistory: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
  },
}));

// Mock the EventsGateway
jest.mock('../events.gateway', () => ({
  EventsGateway: jest.fn().mockImplementation(() => ({
    broadcastMachineUpdate: jest.fn(),
  })),
}));

describe('MachinesService', () => {
  let service: MachinesService;
  let eventsGateway: EventsGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MachinesService,
        EventsGateway, // Provide the mocked EventsGateway
      ],
    }).compile();

    service = module.get<MachinesService>(MachinesService);
    eventsGateway = module.get<EventsGateway>(EventsGateway);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return an array of machines', async () => {
      const machines = [{ id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() }];
      (prisma.machine.findMany as jest.Mock).mockResolvedValue(machines);

      expect(await service.getAll()).toEqual(machines);
    });
  });

  describe('getById', () => {
    it('should return a machine with live history', async () => {
      const machine = { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() };
      const history = [{ id: 1, machineId: 1, temperature: 25, energyConsumption: 100, recordedAt: new Date() }];
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(machine);
      (prisma.machineHistory.findMany as jest.Mock).mockResolvedValue(history);

      expect(await service.getById(1, 'live')).toEqual({ ...machine, history });
      expect(prisma.machineHistory.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.$queryRaw).not.toHaveBeenCalled();
    });

    it('should return a machine with 24h aggregated history', async () => {
      const machine = { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() };
      const rawAggregatedHistory = [{ recordedAt: new Date().toISOString(), temperature: 25, energyConsumption: 100 }];
      const expectedHistory = rawAggregatedHistory.map(item => ({
        id: -1, // Virtual ID
        machineId: 1,
        temperature: Math.round(item.temperature),
        energyConsumption: Math.round(item.energyConsumption),
        recordedAt: new Date(item.recordedAt),
      }));
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(machine);
      (prisma.$queryRaw as jest.Mock).mockResolvedValue(rawAggregatedHistory);

      expect(await service.getById(1, '24h')).toEqual({ ...machine, history: expectedHistory });
      expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
      expect(prisma.machineHistory.findMany).not.toHaveBeenCalled();
    });

    it('should return a machine with 1w aggregated history', async () => {
      const machine = { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() };
      const rawAggregatedHistory = [{ recordedAt: new Date().toISOString(), temperature: 25, energyConsumption: 100 }];
      const expectedHistory = rawAggregatedHistory.map(item => ({
        id: -1, // Virtual ID
        machineId: 1,
        temperature: Math.round(item.temperature),
        energyConsumption: Math.round(item.energyConsumption),
        recordedAt: new Date(item.recordedAt),
      }));
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(machine);
      (prisma.$queryRaw as jest.Mock).mockResolvedValue(rawAggregatedHistory);

      expect(await service.getById(1, '1w')).toEqual({ ...machine, history: expectedHistory });
      expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
      expect(prisma.machineHistory.findMany).not.toHaveBeenCalled();
    });

    it('should return a machine with 1m aggregated history', async () => {
      const machine = { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() };
      const rawAggregatedHistory = [{ recordedAt: new Date().toISOString(), temperature: 25, energyConsumption: 100 }];
      const expectedHistory = rawAggregatedHistory.map(item => ({
        id: -1, // Virtual ID
        machineId: 1,
        temperature: Math.round(item.temperature),
        energyConsumption: Math.round(item.energyConsumption),
        recordedAt: new Date(item.recordedAt),
      }));
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(machine);
      (prisma.$queryRaw as jest.Mock).mockResolvedValue(rawAggregatedHistory);

      expect(await service.getById(1, '1m')).toEqual({ ...machine, history: expectedHistory });
      expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
      expect(prisma.machineHistory.findMany).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if machine not found', async () => {
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getById(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a machine and broadcast the update', async () => {
      const existingMachine = { id: 1, name: 'Machine 1', status: 'Idle', temperature: 20, energyConsumption: 50, updatedAt: new Date(), createdAt: new Date() };
      const updatedMachine = { ...existingMachine, status: 'Running', temperature: 25 };
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(existingMachine);
      (prisma.machine.update as jest.Mock).mockResolvedValue(updatedMachine);
      (prisma.$transaction as jest.Mock).mockImplementation((callbacks) => Promise.all(callbacks)); // Mock transaction to run callbacks
      (prisma.machineHistory.create as jest.Mock).mockResolvedValue({});


      expect(await service.update(1, { temperature: 25 })).toEqual(updatedMachine);
      expect(prisma.machine.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { temperature: 25, status: 'Running' },
      });
      expect(prisma.machineHistory.create).toHaveBeenCalledWith({
        data: {
          machineId: 1,
          temperature: 25,
          energyConsumption: existingMachine.energyConsumption,
        },
      });
      expect(eventsGateway.broadcastMachineUpdate).toHaveBeenCalledWith(updatedMachine);
    });

    it('should throw NotFoundException if machine not found during update', async () => {
      (prisma.machine.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.update(999, { temperature: 30 })).rejects.toThrow(NotFoundException);
    });
  });
});
