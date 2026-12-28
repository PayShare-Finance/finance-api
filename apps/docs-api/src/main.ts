import { NestFactory } from '@nestjs/core';
import { DocsApiModule } from './docs-api.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestFastifyApplication } from '@nestjs/platform-fastify';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(DocsApiModule);

  const config = new DocumentBuilder()
    .setTitle('Finance API Documentation')
    .setDescription('Documentação unificada das APIs do Finance.')
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    explorer: true,
    swaggerOptions: {
      urls: [
        {
          name: 'Auth API',
          url: 'http://localhost:3001/openapi.json',
        },
        {
          name: 'Administrative API',
          url: 'http://localhost:3002/openapi.json',
        },
        {
          name: 'Finance API',
          url: 'http://localhost:3003/openapi.json',
        },
      ],
    },
  });

  await app.listen(process.env.DOCS_API_PORT ?? 3000);
}
bootstrap().catch((error: unknown) => {
  console.error('Application bootstrap failed:', error);
  process.exitCode = 1;
});
