import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose"
import { ResetPassword, ResetPasswordSchema } from "./schemas";
import { RESET_PASSWORD_REPOSITORY, ResetPasswordRepository } from "./repositories";

const repositories = [
  {
    provide: RESET_PASSWORD_REPOSITORY,
    useExisting: ResetPasswordRepository,
  }
];

const schemas = [
  {
    name: ResetPassword.name,
    schema: ResetPasswordSchema
  }
]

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
        }
      }
    }),

    MongooseModule.forFeature(
      schemas
    )
  ],
  providers: [
    ...repositories.map((repository) => repository.useExisting),
    ...repositories
  ],
  exports: repositories.map((repository) => repository.provide)
})
export class MongoModule{}
