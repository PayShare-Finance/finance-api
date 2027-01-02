import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { UserEntity } from '../../entities';
import {
  PASSWORD_HISTORY_REPOSITORY,
  type IPasswordHistoryRepository,
} from '../password-history';
import { IUserRepository } from './user.repository.interface';
import {
  CreateUserInputDTO,
  CreateUserOutputDTO,
  ResetNextLoginInputDTO,
  ResetNextLoginOutputDTO,
  UpdateUserInputDTO,
  UpdateUserWithPasswordValidationInputDTO,
} from './dto';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
    @Inject(PASSWORD_HISTORY_REPOSITORY)
    private readonly passwordHistoryRepository: IPasswordHistoryRepository,
  ) {}

  async findByMail(mail: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: {
        mail,
      },
    });
  }

  async findActiveByMail(mail: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: {
        mail,
        deactivatedAt: IsNull(),
      },
    });
  }

  async createUser(data: CreateUserInputDTO): Promise<CreateUserOutputDTO> {
    const user = this.repository.create(data);

    const savedUser = await this.repository.save(user);

    return {
      id: savedUser.id,
      name: savedUser.name,
      slug: savedUser.slug,
      mail: savedUser.mail,
      pixKey: savedUser.pixKey ?? undefined,
    };
  }

  async updateRefreshTokenHash(
    userId: number,
    refreshTokenHash: string | null,
  ): Promise<void> {
    await this.repository.update(userId, { refreshTokenHash });
  }

  async findByIdWithRefreshToken(userId: number): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .addSelect('user.refreshTokenHash')
      .where('user.id = :userId', { userId })
      .andWhere('user.deactivatedAt IS NULL')
      .getOne();
  }

  async findById(id: number): Promise<UserEntity | null> {
    return await this.repository.findOne({
      where: {
        id,
      },
    });
  }

  async resetNextLogin({
    userId,
    passwordHash,
  }: ResetNextLoginInputDTO): Promise<ResetNextLoginOutputDTO> {
    return await this.repository.manager.transaction(async (manager) => {
      const user = await manager.findOne(UserEntity, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) throw new NotFoundException('Usuário não encontrado');

      user.resetNextLogin = true;
      user.password = passwordHash;

      await manager.save(user);

      return {
        ...user,
        userId,
      };
    });
  }

  async updateUser({
    userId,
    name,
    slug,
    mail,
    passwordHash,
    pixKey,
    resetNextLogin,
    oldUser,
  }: UpdateUserInputDTO): Promise<UserEntity> {
    const user: UserEntity | null = oldUser
      ? oldUser
      : await this.findById(userId);

    if (!user) throw new NotFoundException('Usuário não encontrado.');

    if (name !== undefined) user.name = name;
    if (slug !== undefined) user.slug = slug;
    if (mail !== undefined) user.mail = mail;
    if (passwordHash !== undefined) user.password = passwordHash;
    if (pixKey !== undefined) user.pixKey = pixKey;
    if (resetNextLogin !== undefined) user.resetNextLogin = resetNextLogin;

    await this.repository.save(user);

    return user;
  }

  async updateUserWithPasswordValidation({
    userId,
    passwordHash,
    name,
    slug,
    mail,
    pixKey,
    resetNextLogin,
    validatePassword,
  }: UpdateUserWithPasswordValidationInputDTO): Promise<UserEntity> {
    return await this.repository.manager.transaction(async (manager) => {
      const user = await manager.findOne(UserEntity, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) throw new NotFoundException('Usuário não encontrado.');

      const { passwordHashes } =
        await this.passwordHistoryRepository.findByUserId(userId, manager);

      await validatePassword({
        user,
        passwordHashes,
      });

      if (name !== undefined) user.name = name;
      if (slug !== undefined) user.slug = slug;
      if (mail !== undefined) user.mail = mail;
      if (pixKey !== undefined) user.pixKey = pixKey;
      if (resetNextLogin !== undefined) user.resetNextLogin = resetNextLogin;
      user.password = passwordHash;

      await manager.save(user);

      return user;
    });
  }
}
