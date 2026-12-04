
import {
  Logger,
  Inject,
} from "@nestjs/common";

import {
  OnWorkerEvent,
  Processor,
  WorkerHost,
} from "@nestjs/bullmq";

import { Job } from "bullmq";

import {
  BULL_MAIL_CONCURRENCY,
  BULL_MAIL_QUEUE,
  BULL_MAIL_TEMPLATE_JOB,
} from "libs/shared/src/constants";

import {
  type IPasswordCodesRepository,
  PASSWORD_CODES_REPOSITORY,
} from "libs/shared/src/modules/database/mongo";

import { MailService } from "../services";
import { SendMailWithTemplateInputDTO } from "../dto";

@Processor(BULL_MAIL_QUEUE, {
  concurrency: BULL_MAIL_CONCURRENCY,
})
export class MailProcessor extends WorkerHost {
  constructor(
    private readonly mailService: MailService,

    @Inject(PASSWORD_CODES_REPOSITORY)
    private readonly passwordCodesRepository: IPasswordCodesRepository,

    private readonly logger: Logger
  ) {
    super();

    this.logger.log(`Queue configurada: ${BULL_MAIL_QUEUE}`);
    this.logger.log("MailProcessor inicializado!");
  }

  @OnWorkerEvent("ready")
  onReady() {
    this.logger.log("Worker conectado ao Redis");
    this.logger.log(`Worker queue: ${this.worker.name}`);
    this.logger.log(
      `Worker concurrency: ${this.worker.opts.concurrency}`,
    );
  }

  @OnWorkerEvent("active")
  onActive(job: Job) {
    this.logger.log(`Job iniciado: ${job.id} | ${job.name}`);
  }

  @OnWorkerEvent("completed")
  onCompleted(job: Job) {
    this.logger.log(`Job concluído: ${job.id}`);
  }

  @OnWorkerEvent("failed")
  onFailed(job: Job, error: Error) {
    this.logger.error(
      `Job ${job?.id} falhou: ${error.message}`,
      error.stack,
    );
  }

  @OnWorkerEvent("error")
  onError(error: Error) {
    this.logger.error(`Erro no Worker: ${error.message}`, error.stack);
  }

  async process(job: Job<SendMailWithTemplateInputDTO>): Promise<void> {
    this.logger.log(`Processando job ${job.id} | ${job.name}`);

    switch (job.name) {
      case BULL_MAIL_TEMPLATE_JOB:
        await this.mailService.sendMailWithTemplate(job.data);

      await this.passwordCodesRepository.updatedCodeMailed(
        job.data.userId,
      );

      this.logger.log(`E-mail processado: ${job.id}`);
      break;

      default:
        throw new Error(`Job desconhecido: ${job.name}`);
    }
  }
}
