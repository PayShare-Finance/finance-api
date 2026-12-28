import { getQueueToken } from '@nestjs/bullmq';
import { getConnectionToken } from '@nestjs/mongoose';
import type { TestingModuleBuilder } from '@nestjs/testing';
import { vi } from 'vitest';
import {
  BULL_MAIL_QUEUE,
  MailProcessor,
  MailService,
  PasswordHistory,
} from 'libs/shared/src';
import { createMailServiceMock, resetMailServiceMock } from './email.mock';
import { createMailQueueMock, resetMailQueueMock } from './queue.mock';

const MONGOOSE_MODULE_OPTIONS_TOKEN = 'MongooseModuleOptions';

const createPasswordHistoryModelMock = () => ({
  findOne: vi
    .fn<(...args: unknown[]) => Promise<null>>()
    .mockResolvedValue(null),
  updateOne: vi
    .fn<(...args: unknown[]) => Promise<{ acknowledged: boolean }>>()
    .mockResolvedValue({ acknowledged: true }),
});

const createMongooseConnectionMock = (
  passwordHistoryModel: ReturnType<typeof createPasswordHistoryModelMock>,
) => ({
  models: {
    [PasswordHistory.name]: passwordHistoryModel,
  },
  model: vi
    .fn<
      (
        name: string,
        schema?: unknown,
        collection?: string,
      ) => typeof passwordHistoryModel
    >()
    .mockReturnValue(passwordHistoryModel),
  close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
});

const createExternalServiceMocks = () => {
  const passwordHistoryModel = createPasswordHistoryModelMock();

  return {
    mail: createMailServiceMock(),
    queue: createMailQueueMock(),
    mongoose: {
      connection: createMongooseConnectionMock(passwordHistoryModel),
      passwordHistoryModel,
    },
  };
};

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
    .useValue(mocks.queue)
    .overrideProvider(getConnectionToken())
    .useValue(mocks.mongoose.connection)
    .overrideProvider(MONGOOSE_MODULE_OPTIONS_TOKEN)
    .useValue({
      uri: 'mongodb://localhost:27017',
      waitForModelInit: false,
    });

export const resetExternalServiceMocks = (
  mocks: ExternalServiceMocks,
): void => {
  resetMailServiceMock(mocks.mail);
  resetMailQueueMock(mocks.queue);
  mocks.mongoose.connection.model
    .mockReset()
    .mockReturnValue(mocks.mongoose.passwordHistoryModel);
  mocks.mongoose.connection.close.mockReset().mockResolvedValue(undefined);
  mocks.mongoose.passwordHistoryModel.findOne
    .mockReset()
    .mockResolvedValue(null);
  mocks.mongoose.passwordHistoryModel.updateOne
    .mockReset()
    .mockResolvedValue({ acknowledged: true });
};
