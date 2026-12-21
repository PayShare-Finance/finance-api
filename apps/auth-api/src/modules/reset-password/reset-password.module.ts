import { Module } from "@nestjs/common";
import { MailModule, MongoModule, PasswordService, PostgresModule } from "libs/shared/src";
import { SendNewPasswordService } from "./services";
import { SendNewPasswordController } from "./controllers";

@Module({
  imports: [
    PostgresModule,
    MongoModule,
    MailModule,
  ],
  providers: [
    SendNewPasswordService,
    PasswordService,
  ],
  controllers: [
    SendNewPasswordController,
  ]
})
export class ResetPasswordModule{}
