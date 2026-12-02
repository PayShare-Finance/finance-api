import { Module } from "@nestjs/common";
import { AuthModule, PostgresModule } from "libs/shared/src";
import { GetMyProfileService } from "./services";
import { GetMyProfileController } from "./controllers";

@Module({
  imports: [
    AuthModule,
    PostgresModule,
  ],
  providers: [
    GetMyProfileService,
  ],
  controllers: [
    GetMyProfileController,
  ]
})
export class ProfileModule{}
