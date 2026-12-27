import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import {
  BULL_MAIL_QUEUE,
  BULL_MAIL_TEMPLATE_JOB,
} from 'libs/shared/src/constants';
import { SendMailWithTemplateInputDTO } from '../dto';

@Injectable()
export class MailQueueService {
  constructor(
    @InjectQueue(BULL_MAIL_QUEUE)
    private readonly mailQueue: Queue,
  ) {}

  async enqueueMailWithTemplate(data: SendMailWithTemplateInputDTO) {
    await this.mailQueue.add(BULL_MAIL_TEMPLATE_JOB, data);
  }
}
