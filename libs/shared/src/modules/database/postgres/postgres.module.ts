import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  PASSWORD_HISTORY_REPOSITORY,
  PasswordHistoryRepository,
  TEAM_REPOSITORY,
  TeamRepository,
  USER_REPOSITORY,
  UserRepository,
  WISHLIST_REPOSITORY,
  WishlistRepository,
} from './repositories';
import {
  UserEntity,
  PasswordHistoryEntity,
  TeamEntity,
  UserTeamEntity,
  PurchaseEntity,
  PurchasePaymentEntity,
  WishListEntity,
} from './entities';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  USER_REPOSITORY_FOR_TESTS,
  UserRepositoryForTests,
} from './test-repositories';

const repositories = [
  {
    provide: USER_REPOSITORY,
    useExisting: UserRepository,
  },
  {
    provide: TEAM_REPOSITORY,
    useExisting: TeamRepository,
  },
  {
    provide: WISHLIST_REPOSITORY,
    useExisting: WishlistRepository,
  },
  {
    provide: PASSWORD_HISTORY_REPOSITORY,
    useExisting: PasswordHistoryRepository,
  },
];

const testRepositories = [
  {
    provide: USER_REPOSITORY_FOR_TESTS,
    useExisting: UserRepositoryForTests,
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
      PasswordHistoryEntity,
      TeamEntity,
      UserTeamEntity,
      PurchaseEntity,
      PurchasePaymentEntity,
      WishListEntity,
    ]),
  ],
  providers: [
    ...repositories.map((repository) => repository.useExisting),
    ...repositories,
    ...testRepositories.map((repository) => repository.useExisting),
    ...testRepositories,
  ],
  exports: [
    ...repositories.map((repository) => repository.provide),
    ...testRepositories.map((repository) => repository.provide),
  ],
})
export class PostgresModule {}
