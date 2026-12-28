import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { USER_REPOSITORY, type IUserRepository } from 'libs/shared/src';
import { GetMyProfileInputDTO, GetMyProfileOutputDTO } from '../dto';

@Injectable()
export class GetMyProfileService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly repository: IUserRepository,
  ) {}

  public async execute({
    id,
  }: GetMyProfileInputDTO): Promise<GetMyProfileOutputDTO> {
    const user = await this.repository.findById(id);

    if (!user) throw new NotFoundException('O usuário não foi encontrado.');

    return {
      id: user.id,
      name: user.name,
      slug: user.slug,
      mail: user.mail,
      pixKey: user.pixKey,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
