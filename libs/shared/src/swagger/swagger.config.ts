import { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
} from '@nestjs/swagger';

export interface SwaggerOptions {
  title: string;
  description: string;
  version?: string;
  path?: string;
  jsonPath?: string;
}

export class SwaggerConfig {
  static setup(
    app: INestApplication,
    options: SwaggerOptions,
  ): void {
    const config = new DocumentBuilder()
      .setTitle(options.title)
      .setDescription(options.description)
      .setVersion(options.version ?? '1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        'access-token',
      )
      .build();

    const document = SwaggerModule.createDocument(
      app,
      config,
    );

    SwaggerModule.setup(
      'docs',
      app,
      document,
      {
        ui: false,
        jsonDocumentUrl: options.jsonPath ?? 'openapi.json',
      },
    );
  }
}
