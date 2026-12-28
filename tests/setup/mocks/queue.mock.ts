import { vi } from 'vitest';

export const createMailQueueMock = () => ({
  add: vi
    .fn<(name: string, data: unknown) => Promise<{ id: string }>>()
    .mockResolvedValue({ id: 'mock-job-id' }),
  getFailed: vi
    .fn<(start?: number, end?: number) => Promise<unknown[]>>()
    .mockResolvedValue([]),
  close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
  onApplicationShutdown: vi
    .fn<() => Promise<void>>()
    .mockResolvedValue(undefined),
  opts: {},
});

export type MailQueueMock = ReturnType<typeof createMailQueueMock>;

export const resetMailQueueMock = (mock: MailQueueMock): void => {
  mock.add.mockReset().mockResolvedValue({ id: 'mock-job-id' });
  mock.getFailed.mockReset().mockResolvedValue([]);
  mock.close.mockReset().mockResolvedValue(undefined);
  mock.onApplicationShutdown.mockReset().mockResolvedValue(undefined);
};
