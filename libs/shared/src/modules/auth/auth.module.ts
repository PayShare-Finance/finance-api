import { Module } from "@nestjs/common";
import { JwtStrategy } from "./strategies";
import { JwtAuthGuard, PasswordChangeRequiredGuard } from "./guards";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule } from "@nestjs/config";
import { PostgresModule } from "../database";

@Module({
  imports: [
    ConfigModule,
    PostgresModule,

    PassportModule.register({
      defaultStrategy: "jwt",
    }),

    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: Number(process.env.JWT_EXPIRES_IN),
      },
    }),
  ],
  providers: [
    JwtStrategy,
    JwtAuthGuard,
    PasswordChangeRequiredGuard,
  ],
  exports: [
    JwtAuthGuard,
    PasswordChangeRequiredGuard,
  ],
})
export class AuthModule {}
