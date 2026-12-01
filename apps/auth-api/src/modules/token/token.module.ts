import { Module } from "@nestjs/common";
import { AuthenticateUserService, RegisterUserService } from "./services";
import { AuthenticateUserController, RegisterUserController } from "./controllers";
import { PasswordService, PostgresModule } from "libs/shared/src";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Module({
  imports: [
    PostgresModule,
    ConfigModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>("JWT_SECRET"),

        signOptions: {
          expiresIn: Number(
            configService.getOrThrow<string>("JWT_EXPIRES_IN"),
          ),
        },
      }),
    }),
  ],
  providers: [
    PasswordService,
    RegisterUserService,
    AuthenticateUserService
  ],
  controllers: [
    RegisterUserController,
    AuthenticateUserController,
  ]
})
export class TokenModule{}
