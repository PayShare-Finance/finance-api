import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { USER_REPOSITORY, UserRepository } from './repositories';
import { UserEntity } from './entities';

const repositories = [
  {
    provide: USER_REPOSITORY, 
    useExisting: UserRepository,
  },
];

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',

      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,

      autoLoadEntities: true,

      synchronize: false,
    }),

    TypeOrmModule.forFeature([
      UserEntity
    ])
  ],
  providers: [
    ...repositories.map(repository => repository.useExisting),
    ...repositories
  ],
  exports: [
    USER_REPOSITORY
  ],
})
export class PostgresModule {}
