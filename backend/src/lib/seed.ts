import { prisma, Prisma } from './prisma';

export async function runSeed() {
  const count = await prisma.machine.count();
  if (count === 0) {
    await prisma.machine.createMany({
      data: [
        {
          name: 'Lathe Machine',
          status: 'Running',
          temperature: 75,
          energyConsumption: 1200,
        },
        {
          name: 'CNC Milling Machine',
          status: 'Idle',
          temperature: 65,
          energyConsumption: 800,
        },
        {
          name: 'Injection Molding Machine',
          status: 'Stopped',
          temperature: 85,
          energyConsumption: 1500,
        },
      ],
    });
    console.log('Machines seeded');

    // Seed MachineHistory data
    const createdMachines = await prisma.machine.findMany();
    const historyToCreate: Prisma.MachineHistoryCreateManyInput[] = [];
    const twentyDaysAgo = new Date();
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    createdMachines.forEach(machine => {
      for (let i = 0; i < 500; i++) {
        const randomTime = new Date(
          twentyDaysAgo.getTime() + Math.random() * (new Date().getTime() - twentyDaysAgo.getTime())
        );
        historyToCreate.push({
          machineId: machine.id,
          temperature: machine.temperature + Math.floor(Math.random() * 21) - 10, // +/- 10 degrees
          energyConsumption: machine.energyConsumption + Math.floor(Math.random() * 201) - 100, // +/- 100 kWh
          recordedAt: randomTime,
        });
      }
    });

    await prisma.machineHistory.createMany({
      data: historyToCreate,
    });
    console.log('Machine history seeded');

  } else {
    console.log('Machines already present, skipping seeding');
  }
}

if (require.main === module) {
  runSeed()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
