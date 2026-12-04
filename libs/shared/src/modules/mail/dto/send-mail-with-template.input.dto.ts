export type SendMailWithTemplateInputDTO = {
  userId: number;
  to: string;
  templateId: number;
  params: Record<string, string>;
}
