import { Module } from '@nestjs/common';
import {
  AuthModule,
  MailModule,
  PasswordReuseValidationService,
  PasswordService,
  PostgresModule,
} from 'libs/shared/src';
import { ChangePasswordService, SendNewPasswordService } from './services';
import {
  ChangePasswordController,
  SendNewPasswordController,
} from './controllers';

@Module({
  imports: [PostgresModule, MailModule, AuthModule],
  providers: [
    PasswordService,
    PasswordReuseValidationService,
    SendNewPasswordService,
    ChangePasswordService,
  ],
  controllers: [SendNewPasswordController, ChangePasswordController],
})
export class ResetPasswordModule {}
