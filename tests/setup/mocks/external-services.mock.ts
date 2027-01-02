import { getQueueToken } from '@nestjs/bullmq';
import type { TestingModuleBuilder } from '@nestjs/testing';
import { BULL_MAIL_QUEUE, MailProcessor, MailService } from 'libs/shared/src';
import { createMailServiceMock, resetMailServiceMock } from './email.mock';
import { createMailQueueMock, resetMailQueueMock } from './queue.mock';

const createExternalServiceMocks = () => ({
  mail: createMailServiceMock(),
  queue: createMailQueueMock(),
});

export type ExternalServiceMocks = ReturnType<
  typeof createExternalServiceMocks
>;

export const createTestExternalServiceMocks = (): ExternalServiceMocks =>
  createExternalServiceMocks();

export const applyExternalServiceMocks = (
  builder: TestingModuleBuilder,
  mocks: ExternalServiceMocks,
): TestingModuleBuilder =>
  builder
    .overrideProvider(MailService)
    .useValue(mocks.mail)
    .overrideProvider(MailProcessor)
    .useValue({})
    .overrideProvider(getQueueToken(BULL_MAIL_QUEUE))
    .useValue(mocks.queue);

export const resetExternalServiceMocks = (
  mocks: ExternalServiceMocks,
): void => {
  resetMailServiceMock(mocks.mail);
  resetMailQueueMock(mocks.queue);
};
