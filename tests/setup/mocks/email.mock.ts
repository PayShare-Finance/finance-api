import { vi } from 'vitest';

type SendMailWithTemplateInput = {
  to: string;
  templateId: number;
  params: Record<string, unknown>;
};

export const createMailServiceMock = () => ({
  sendMailWithoutTemplate: vi
    .fn<(to: string, subject: string, html: string) => Promise<void>>()
    .mockResolvedValue(undefined),
  sendMailWithTemplate: vi
    .fn<(input: SendMailWithTemplateInput) => Promise<void>>()
    .mockResolvedValue(undefined),
});

export type MailServiceMock = ReturnType<typeof createMailServiceMock>;

export const resetMailServiceMock = (mock: MailServiceMock): void => {
  mock.sendMailWithoutTemplate.mockReset().mockResolvedValue(undefined);
  mock.sendMailWithTemplate.mockReset().mockResolvedValue(undefined);
};
