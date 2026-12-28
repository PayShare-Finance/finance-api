import { NestFactory } from '@nestjs/core';
import { AuthApiModule } from './auth-api.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { NestFastifyApplication } from '@nestjs/platform-fastify';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AuthApiModule);

  app.enableCors({
    origin: 'http://localhost:3000',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.setGlobalPrefix('/api/auth');

  const config = new DocumentBuilder()
    .setTitle('PayShare - Auth API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    ui: false,
    jsonDocumentUrl: 'openapi.json',
  });

  await app.listen(process.env.AUTH_API_PORT ?? 3001);
}
bootstrap().catch((error: unknown) => {
  console.error('Application bootstrap failed:', error);
  process.exitCode = 1;
});
