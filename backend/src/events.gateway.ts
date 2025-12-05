import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { jwtConstants } from './auth/constants';
import { MachinesService } from './machines/machines.service';
import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { Machine } from './generated/prisma/client';

@Injectable()
@WebSocketGateway({ cors: { origin: '*' } })
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly jwtService: JwtService;
  private readonly machinesService: MachinesService;
  private clients: Map<string, string> = new Map();

  constructor(
    jwtService: JwtService,
    @Inject(forwardRef(() => MachinesService)) machinesService: MachinesService,
  ) {
    this.jwtService = jwtService;
    this.machinesService = machinesService;
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;
      if (!token) throw new Error('No token');
      const payload = this.jwtService.verify(token, { secret: jwtConstants.secret });
      if (!payload?.email) throw new Error('Bad token');
      this.clients.set(client.id, payload.email);
      const machines = await this.machinesService.getAll();
      client.emit('machines', machines);
    } catch (e) {
      client.emit('error', 'Authentication error');
      return client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.clients.delete(client.id);
  }

  async broadcastMachineUpdate(machine: Machine) {
    this.server.emit('machineUpdated', machine);
  }

  async broadcastMachinesAll() {
    const machines = await this.machinesService.getAll();
    this.server.emit('machines', machines);
  }
}
