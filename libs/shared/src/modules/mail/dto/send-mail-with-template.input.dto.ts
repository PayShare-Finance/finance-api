export type SendMailWithTemplateInputDTO = {
  to: string;
  templateId: number;
  params: Record<string, any>;
};
