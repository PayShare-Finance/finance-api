import { Module } from "@nestjs/common";
import { RegisterUserService } from "./services";
import { RegisterUserController } from "./controllers";
import { PasswordService, PostgresModule } from "libs/shared/src";

@Module({
  imports: [
    PostgresModule
  ],
  providers: [
    PasswordService,
    RegisterUserService
  ],
  controllers: [
    RegisterUserController
  ]
})
export class TokenModule{}
