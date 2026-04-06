import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // <--- IMPORTANTE: Permite que o Dashboard conecte
  await app.listen(process.env.PORT ?? 3001); // <--- Mudei para 3001
}
bootstrap();
