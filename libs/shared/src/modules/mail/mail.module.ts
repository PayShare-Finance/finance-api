import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MailQueueService, MailService, RetryFailedMailJobsService } from "./services";
import { BullModule } from "@nestjs/bullmq";
import { MongoModule } from "libs/shared/src/modules/database/mongo";
import { MailProcessor } from "./processors";
import { BULL_MAIL_QUEUE } from "../../constants";
import { Logger } from "@nestjs/common";

@Module({
  imports: [
    ConfigModule,
    MongoModule,
    BullModule.registerQueue({
      name: BULL_MAIL_QUEUE
    }),
  ],
  providers: [
    MailService,
    MailQueueService,
    RetryFailedMailJobsService,
    MailProcessor,
    Logger,
  ],
  exports: [
    MailQueueService
  ]
})
export class MailModule{}
