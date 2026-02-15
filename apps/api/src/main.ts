import { NestFactory } from '@nestjs/core';
import { json, raw } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use('/payments/webhook', raw({ type: 'application/json' }));
  app.use(json());

  app.enableCors({ origin: true, credentials: true });
  await app.listen(process.env.PORT || 4000);
}

bootstrap();
