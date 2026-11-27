import { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule as NestSwaggerModule,
} from '@nestjs/swagger';

export class SwaggerAggregatorConfig {
  static setup(app: INestApplication): void {
    const config = new DocumentBuilder()
      .setTitle('PayShare API Documentation')
      .setDescription(
        'Documentação unificada de todas as APIs do projeto PayShare',
      )
      .setVersion('1.0.0')
      .build();

    const document = NestSwaggerModule.createDocument(
      app,
      config,
    );

    NestSwaggerModule.setup(
      'api/docs',
      app,
      document,
      {
        swaggerOptions: {
          urls: [
            {
              name: 'Auth API',
              url: 'http://localhost:3001/openapi.json',
            },
            {
              name: 'Users API',
              url: 'http://localhost:3002/openapi.json',
            },
            {
              name: 'Payments API',
              url: 'http://localhost:3003/openapi.json',
            },
          ],
          urlsPrimaryName: 'Auth API',
        },
      },
    );
  }
}
