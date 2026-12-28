import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

import {
  BULL_MAIL_QUEUE,
  BULL_MAIL_TEMPLATE_JOB,
  BREVO_RESET_PASSWORD_TEMPLATE,
} from 'libs/shared/src/constants';
import { SendMailWithTemplateInputDTO } from '../dto';

@Injectable()
export class RetryFailedMailJobsService {
  private readonly logger = new Logger(RetryFailedMailJobsService.name);

  private readonly MAX_MANUAL_RETRIES = 3;

  constructor(
    @InjectQueue(BULL_MAIL_QUEUE)
    private readonly mailQueue: Queue<SendMailWithTemplateInputDTO>,
  ) {}

  @Cron('0 0 * * *', {
    timeZone: 'America/Sao_Paulo',
  })
  async retryFailedPasswordResetEmails(): Promise<void> {
    const jobs = await this.mailQueue.getFailed(0, 49);

    for (const job of jobs) {
      if (
        job.name !== BULL_MAIL_TEMPLATE_JOB ||
        job.data?.templateId !== BREVO_RESET_PASSWORD_TEMPLATE
      ) {
        continue;
      }

      if (job.attemptsMade >= this.MAX_MANUAL_RETRIES) {
        this.logger.warn(`Job ${job.id} atingiu o limite de tentativas.`);
        continue;
      }

      try {
        await job.retry('failed');

        this.logger.log(`Job ${job.id} reenfileirado com sucesso.`);
      } catch (error) {
        this.logger.error(
          `Falha ao reenfileirar job ${job.id}.`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }
}
