import { Controller, Get, Param, Post, Body, UseGuards, Query } from '@nestjs/common';
import { MachinesService } from './machines.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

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
    @Query('startTime') startTime?: string,
    @Query('endTime') endTime?: string,
  ) {
    return this.machinesService.getById(
      Number(id),
      startTime ? new Date(startTime) : undefined,
      endTime ? new Date(endTime) : undefined,
    );
  }

  @Post(':id/update')
  updateQ(@Param('id') id: string, @Body() body: any) {
    return this.machinesService.update(Number(id), body);
  }
}
