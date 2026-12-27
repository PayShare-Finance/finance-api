import { Module } from "@nestjs/common";
import { AuthModule, MailModule, MongoModule, PasswordService, PostgresModule } from "libs/shared/src";
import { ChangePasswordService, SendNewPasswordService } from "./services";
import { ChangePasswordController, SendNewPasswordController } from "./controllers";

@Module({
  imports: [
    PostgresModule,
    MongoModule,
    MailModule,
    AuthModule,
  ],
  providers: [
    PasswordService,
    SendNewPasswordService,
    ChangePasswordService,
  ],
  controllers: [
    SendNewPasswordController,
    ChangePasswordController,
  ]
})
export class ResetPasswordModule{}
