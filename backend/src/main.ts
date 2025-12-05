import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { runSeed } from './lib/seed';
import dotenv from 'dotenv';

async function bootstrap() {
  await runSeed();
  dotenv.config();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.FRONTEND_URL,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
