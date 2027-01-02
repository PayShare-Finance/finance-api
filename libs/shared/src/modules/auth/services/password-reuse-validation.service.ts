import { BadRequestException, Injectable } from '@nestjs/common';
import { PasswordService } from './password.service';

export type ValidatePasswordReuseInputDTO = {
  password: string;
  currentPasswordHash: string;
  passwordHistoryHashes: string[];
};

@Injectable()
export class PasswordReuseValidationService {
  constructor(private readonly passwordService: PasswordService) {}

  public async validate({
    password,
    currentPasswordHash,
    passwordHistoryHashes,
  }: ValidatePasswordReuseInputDTO): Promise<void> {
    const hashes = [currentPasswordHash, ...passwordHistoryHashes];

    for (const hash of hashes) {
      if (await this.passwordService.verify(hash, password))
        throw new BadRequestException(
          'A senha deve ser diferente das últimas 5 senhas.',
        );
    }
  }
}
