import { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule as NestSwaggerModule,
} from '@nestjs/swagger';
import { SwaggerOptions } from "./swagger.config";

export class SwaggerModule {
  static setup(
    app: INestApplication,
    options: SwaggerOptions,
  ): void {
    const config = new DocumentBuilder()
      .setTitle(options.title)
      .setDescription(options.description)
      .setVersion(options.version ?? '1.0')
      .addBearerAuth()
      .build();

    const document = NestSwaggerModule.createDocument(
      app,
      config,
    );

    NestSwaggerModule.setup(
      options.path ?? 'api/docs',
      app,
      document,
    );
  }
}
