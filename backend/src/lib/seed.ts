import { prisma } from './prisma';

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
