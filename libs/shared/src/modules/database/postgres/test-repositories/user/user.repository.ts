import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../entities';
import { CreateUserInputDTO } from './dto';
import { IUserRepositoryForTests } from './user.repository.interface';

@Injectable()
export class UserRepositoryForTests implements IUserRepositoryForTests {
  private createdIds: number[] = [];

  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  async createUser(data: CreateUserInputDTO): Promise<UserEntity> {
    const user = this.repository.create(data);

    await this.repository.save(user);

    this.createdIds.push(user.id);

    return user;
  }

  async deleteCreatedMocks(): Promise<void> {
    if (this.createdIds.length === 0) return;

    await this.repository.delete(this.createdIds);

    this.createdIds = [];
  }
}
