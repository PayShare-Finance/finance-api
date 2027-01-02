import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { EntityManager, Repository } from 'typeorm';
import { PasswordHistoryEntity } from '../../entities';
import type { FindByUserIdOutputDTO } from './dto';
import { IPasswordHistoryRepository } from './password-history.repository.interface';

@Injectable()
export class PasswordHistoryRepository implements IPasswordHistoryRepository {
  constructor(
    @InjectRepository(PasswordHistoryEntity)
    private readonly repository: Repository<PasswordHistoryEntity>,
  ) {}

  public async findByUserId(
    userId: number,
    manager?: EntityManager,
  ): Promise<FindByUserIdOutputDTO> {
    const repository = manager
      ? manager.getRepository(PasswordHistoryEntity)
      : this.repository;

    const passwordHistory = await repository.find({
      where: { userId },
      order: { createdAt: 'DESC', id: 'DESC' },
    });

    return {
      userId,
      passwordHashes: passwordHistory.map((history) => history.passwordHash),
    };
  }
}
