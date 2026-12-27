import { Injectable, NotFoundException } from "@nestjs/common";
import { IsNull, Repository } from "typeorm";
import { UserEntity } from "../../entities";
import { IUserRepository } from "./user.repository.interface";
import { CreateUserInputDTO, CreateUserOutputDTO, ResetNextLoginInputDTO, ResetNextLoginOutputDTO, UpdateUserInputDTO } from "./dto";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class UserRepository
implements IUserRepository{
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  async findByMail(mail: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: {
        mail
      }
    });
  }

  async findActiveByMail(mail: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: {
        mail,
        deactivatedAt: IsNull() 
      }
    });
  }


  async createUser({
    name,
    slug,
    mail,
    password,
    pixKey,
  }: CreateUserInputDTO): Promise<CreateUserOutputDTO> {
    const user = this.repository.create({
      name,
      slug,
      mail,
      password,
      pixKey,
    });

    const savedUser = await this.repository.save(user);

    return {
      id: savedUser.id,
      name: savedUser.name,
      slug: savedUser.slug,
      mail: savedUser.mail,
      pixKey: savedUser.pixKey,
    };
  }

  async updateRefreshTokenHash(
    userId: number,
    refreshTokenHash: string | null,
  ): Promise<void> {
    await this.repository.update(
      userId,
      { refreshTokenHash },
    );
  }

  async findByIdWithRefreshToken(
    userId: number,
  ): Promise<UserEntity | null> {
    return this.repository
    .createQueryBuilder("user")
    .addSelect("user.refreshTokenHash")
    .where("user.id = :userId", { userId })
    .andWhere("user.deactivatedAt IS NULL")
    .getOne();
  }

  async findById(id: number): Promise<UserEntity | null> {
    return await this.repository.findOne({
      where: {
        id
      }
    });
  }

  async resetNextLogin({
    userId,
    passwordHash
  }: ResetNextLoginInputDTO): Promise<ResetNextLoginOutputDTO> {
    const user = await this.findById(userId);

    if (!user) throw new NotFoundException("Usuário não encontrado");

    user.resetNextLogin = true;
    user.password = passwordHash;

    await this.repository.save(user);

    return {
      ...user,
      userId
    };
  }

  async updateUser({
    userId,
    name,
    slug,
    mail,
    passwordHash,
    pixKey,
    resetNextLogin,
    oldUser
  }: UpdateUserInputDTO): Promise<UserEntity> {
    const user: UserEntity | null = oldUser 
      ? oldUser 
      : await this.findById(userId);

    if (!user) throw new NotFoundException("Usuário não encontrado.");

    if (name) user.name = name;
    if (slug) user.slug = slug;
    if (mail) user.mail = mail;
    if (passwordHash) user.password = passwordHash;
    if (pixKey) user.pixKey = pixKey;
    if (resetNextLogin != undefined) user.resetNextLogin = resetNextLogin;

    await this.repository.save(user);

    return user;
  }
}
