import { Inject, Injectable } from "@nestjs/common";
import { 
  MailQueueService, 
  USER_REPOSITORY, 
  type IUserRepository, 
  BREVO_RESET_PASSWORD_TEMPLATE,
  PasswordService,
  generatePassword, 
} from "libs/shared/src";
import { SendNewPasswordInputDTO } from "../dto";

@Injectable()
export class SendNewPasswordService{
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly mailQueueService: MailQueueService,
    private readonly passwordService: PasswordService,
  ){}

  public async execute(
    { mail }: SendNewPasswordInputDTO 
  ): Promise<void>{
    const user = await this.userRepository.findActiveByMail(mail);

    if (user){
      const password: string = generatePassword();
      const passwordHash: string = await this.passwordService.hash(password);

      await this.userRepository.resetNextLogin({
        userId: user.id,
        passwordHash,
      });

      await this.mailQueueService.enqueueMailWithTemplate({
        to: mail,
        templateId: BREVO_RESET_PASSWORD_TEMPLATE,
        params: {
          userId: user.id,
          name: user.name,
          password,
        }
      });
    }
  }
}
