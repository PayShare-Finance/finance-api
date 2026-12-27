import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  TEAM_REPOSITORY,
  TeamRepository,
  USER_REPOSITORY,
  UserRepository,
} from './repositories';
import {
  UserEntity,
  TeamEntity,
  UserTeamEntity,
  PurchaseEntity,
  PurchasePaymentEntity,
} from './entities';
import { ConfigModule, ConfigService } from '@nestjs/config';

const repositories = [
  {
    provide: USER_REPOSITORY,
    useExisting: UserRepository,
  },
  {
    provide: TEAM_REPOSITORY,
    useExisting: TeamRepository,
  },
];

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('POSTGRES_HOST'),
        port: config.get<number>('POSTGRES_PORT'),
        username: config.get<string>('POSTGRES_USER'),
        password: config.get<string>('POSTGRES_PASSWORD'),
        database: config.get<string>('POSTGRES_DB'),

        autoLoadEntities: true,

        synchronize: false,
      }),
    }),

    TypeOrmModule.forFeature([
      UserEntity,
      TeamEntity,
      UserTeamEntity,
      PurchaseEntity,
      PurchasePaymentEntity,
    ]),
  ],
  providers: [
    ...repositories.map((repository) => repository.useExisting),
    ...repositories,
  ],
  exports: repositories.map((repository) => repository.provide),
})
export class PostgresModule {}
