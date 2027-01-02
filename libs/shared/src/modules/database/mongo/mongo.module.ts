import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Example, ExampleSchema } from './schemas';

const schemas = [
  {
    name: Example.name,
    schema: ExampleSchema,
  },
];

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.get<string>('MONGODB_URI');
        const dbName = configService.get<string>('MONGODB_DATABASE');

        if (!uri) {
          throw new Error(
            'MONGODB_URI não está definida nas variáveis de ambiente',
          );
        }

        if (!dbName) {
          throw new Error(
            'MONGODB_DATABASE não está definida nas variáveis de ambiente',
          );
        }

        return {
          uri,
          dbName,
        };
      },
    }),
    MongooseModule.forFeature(schemas),
  ],
  exports: [MongooseModule],
})
export class MongoModule {}
