import { Inject, Injectable } from "@nestjs/common";
import { 
  MailQueueService, 
  generateCode, 
  USER_REPOSITORY, 
  type IUserRepository, 
  BREVO_RESET_PASSWORD_TEMPLATE, 
  PASSWORD_CODES_REPOSITORY, 
  type IPasswordCodesRepository 
} from "libs/shared/src";
import { SendCodeInputDTO } from "../dto";

@Injectable()
export class SendCodeService{
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_CODES_REPOSITORY)
    private readonly passowordCodesRepository: IPasswordCodesRepository,
    private readonly mailQueueService: MailQueueService
  ){}

  public async execute(
    { mail }: SendCodeInputDTO
  ): Promise<void>{
    const user = await this.userRepository.findActiveByMail(mail);

    if (user){
      const existsCode = await this.passowordCodesRepository.findCodeByUserId(user?.id);

      if (!existsCode.code){
        const code: string = generateCode().toString();

        await this.passowordCodesRepository.createPasswordCode({
          userId: user.id,
          code,
        });

        await this.mailQueueService.enqueueMailWithTemplate({
          userId: user.id,
          to: mail,
          templateId: BREVO_RESET_PASSWORD_TEMPLATE,
          params: {
            code,
            name: user.name
          }
        });
      }
    }
  }
}
