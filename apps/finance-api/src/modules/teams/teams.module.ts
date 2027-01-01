import { Module } from '@nestjs/common';
import { AuthModule, PostgresModule } from 'libs/shared/src';
import { FindManyTeamsController } from './controllers';
import { FindManyTeamsService } from './services';

@Module({
  imports: [AuthModule, PostgresModule],
  providers: [FindManyTeamsService],
  controllers: [FindManyTeamsController],
})
export class TeamsModule {}
