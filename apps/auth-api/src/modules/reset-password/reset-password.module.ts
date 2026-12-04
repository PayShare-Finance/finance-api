import { Module } from "@nestjs/common";
import { SendCodeService } from "./services";
import { SendCodeController } from "./controllers";
import { MailModule, MongoModule, PostgresModule } from "libs/shared/src";

@Module({
  imports: [
    PostgresModule,
    MongoModule,
    MailModule,
  ],
  providers: [
    SendCodeService,
  ],
  controllers: [
    SendCodeController,
  ]
})
export class ResetPasswordModule{}
