import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
import { AppModule } from './../src/app.module';
import { JwtAuthGuard } from './../src/auth/jwt-auth.guard';
import { MachinesService } from './../src/machines/machines.service';
import { NotFoundException } from '@nestjs/common';

describe('MachinesController (e2e)', () => {
  let app: INestApplication;
  let machinesService: MachinesService;

  // Mock the JwtAuthGuard to always allow access during E2E tests
  const mockJwtAuthGuard = {
    canActivate: jest.fn(() => true),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    machinesService = moduleFixture.get<MachinesService>(MachinesService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('/machines (GET) should return all machines', () => {
    const testMachines = [
      { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() },
      { id: 2, name: 'Machine 2', status: 'Idle', temperature: 20, energyConsumption: 50, updatedAt: new Date(), createdAt: new Date() },
    ];
    jest.spyOn(machinesService, 'getAll').mockResolvedValue(testMachines);

    return supertest(app.getHttpServer())
      .get('/machines')
      .expect(200)
      .expect(testMachines);
  });

  it('/machines/:id (GET) should return a machine by ID', () => {
    const testMachine = { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date(), history: [] };
    jest.spyOn(machinesService, 'getById').mockResolvedValue(testMachine);

    return supertest(app.getHttpServer())
      .get('/machines/1')
      .expect(200)
      .expect(testMachine);
  });

  it('/machines/:id (GET) should return 404 if machine not found', () => {
    jest.spyOn(machinesService, 'getById').mockRejectedValue(new NotFoundException('Machine not found'));

    return supertest(app.getHttpServer())
      .get('/machines/999')
      .expect(404)
      .expect({ statusCode: 404, message: 'Machine not found', error: 'Not Found' });
  });

  it('/machines/:id/update (POST) should update a machine', () => {
    const updatedMachine = { id: 1, name: 'Machine 1', status: 'Running', temperature: 30, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() };
    jest.spyOn(machinesService, 'update').mockResolvedValue(updatedMachine);

    return supertest(app.getHttpServer())
      .post('/machines/1/update')
      .send({ temperature: 30 })
      .expect(200)
      .expect(updatedMachine);
  });

  it('/machines/:id/update (POST) should return 404 if machine not found', () => {
    jest.spyOn(machinesService, 'update').mockRejectedValue(new NotFoundException('Machine not found'));

    return supertest(app.getHttpServer())
      .post('/machines/999/update')
      .send({ temperature: 30 })
      .expect(404)
      .expect({ statusCode: 404, message: 'Machine not found', error: 'Not Found' });
  });
});
