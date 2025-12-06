import { Controller, Get, Param, Post, Body, UseGuards, Query } from '@nestjs/common';
import { MachinesService } from './machines.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PartialType } from '@nestjs/mapped-types';
import { Machine } from '../generated/prisma/client';

class MachineClass implements Required<Machine> {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
  updatedAt: Date;
  createdAt: Date;
}

export class UpdateMachineDto extends PartialType(MachineClass) {}

@UseGuards(JwtAuthGuard)
@Controller('machines')
export class MachinesController {
  constructor(private readonly machinesService: MachinesService) {}

  @Get()
  getAll() {
    return this.machinesService.getAll();
  }

  @Get(':id')
  getById(
    @Param('id') id: string,
    @Query('timeRange') timeRange?: 'live' | '24h' | '1w' | '1m',
  ) {
    return this.machinesService.getById(
      Number(id),
      timeRange,
    );
  }

  @Post(':id/update')
  update(@Param('id') id: string, @Body() body: UpdateMachineDto) {
    return this.machinesService.update(Number(id), body);
  }
}
