import { Module } from "@nestjs/common";
import { AuthModule, PostgresModule } from "libs/shared/src";
import { CreateTeamService } from "./services";
import { CreateTeamController } from "./controllers";

@Module({
  imports: [
    AuthModule,
    PostgresModule
  ],
  providers: [
    CreateTeamService,
  ],
  controllers: [
    CreateTeamController,
  ]
})
export class TeamsModule{}
