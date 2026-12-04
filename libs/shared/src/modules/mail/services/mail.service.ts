import { BrevoClient } from "@getbrevo/brevo";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SendMailWithTemplateInputDTO } from "../dto";

@Injectable()
export class MailService{
  private mailApi: BrevoClient;

  constructor(
    private readonly configService: ConfigService
  ){}

  onModuleInit(){
    this.mailApi = new BrevoClient({
      apiKey: this.configService.getOrThrow<string>(
        "BREVO_API_KEY",
      ),
      maxRetries: 0
    });
  }

  public async sendMailWithoutTemplate(
    to: string,
    subject: string,
    html: string
  ) {
    return this.mailApi.transactionalEmails.sendTransacEmail({
      sender: {
        name: 'PayShare',
        email: this.configService.getOrThrow('BREVO_SENDER_EMAIL'),
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    });
  }

  public async sendMailWithTemplate(
    { to, templateId, params }: SendMailWithTemplateInputDTO
  ){
    return this.mailApi.transactionalEmails.sendTransacEmail({
      sender: {
        name: 'PayShare',
        email: this.configService.getOrThrow('BREVO_SENDER_EMAIL'),
      },
      to: [{ email: to }],
      templateId,
      params
    });
  }
}
