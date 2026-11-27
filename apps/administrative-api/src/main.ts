import { NestFactory } from '@nestjs/core';
import { AdministrativeApiModule } from './administrative-api.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AdministrativeApiModule);

  app.enableCors({
    origin: 'http://localhost:3000',
  });

  const config = new DocumentBuilder()
  .setTitle('PayShare - Administrative API')
  .setVersion('1.0')
  .addBearerAuth()
  .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    ui: false,
    jsonDocumentUrl: 'openapi.json',
  });
 
  await app.listen(process.env.ADMINISTRATIVE_API_PORT ?? 3002);
}
bootstrap();
