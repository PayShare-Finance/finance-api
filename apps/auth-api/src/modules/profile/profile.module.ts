import { Module } from '@nestjs/common';
import {
  AuthModule,
  PasswordReuseValidationService,
  PasswordService,
  PostgresModule,
} from 'libs/shared/src';
import { GetMyProfileService, UpdateMyProfileService } from './services';
import {
  GetMyProfileController,
  UpdateMyProfileController,
} from './controllers';

@Module({
  imports: [AuthModule, PostgresModule],
  providers: [
    PasswordService,
    PasswordReuseValidationService,
    GetMyProfileService,
    UpdateMyProfileService,
  ],
  controllers: [GetMyProfileController, UpdateMyProfileController],
})
export class ProfileModule {}
