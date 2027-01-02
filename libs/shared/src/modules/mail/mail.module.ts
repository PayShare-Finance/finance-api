import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  MailQueueService,
  MailService,
  RetryFailedMailJobsService,
} from './services';
import { BullModule } from '@nestjs/bullmq';
import { MailProcessor } from './processors';
import { BULL_MAIL_QUEUE } from '../../constants';
import { Logger } from '@nestjs/common';
import { PasswordService } from '../auth';

@Module({
  imports: [
    ConfigModule,
    BullModule.registerQueue({
      name: BULL_MAIL_QUEUE,
    }),
  ],
  providers: [
    MailService,
    MailQueueService,
    RetryFailedMailJobsService,
    MailProcessor,
    Logger,
    PasswordService,
  ],
  exports: [MailQueueService],
})
export class MailModule {}
