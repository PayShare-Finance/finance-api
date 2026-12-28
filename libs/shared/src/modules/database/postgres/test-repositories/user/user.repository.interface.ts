import { UserEntity } from '../../entities';
import { CreateUserInputDTO } from './dto';

export interface IUserRepositoryForTests {
  createUser(data: CreateUserInputDTO): Promise<UserEntity>;
  deleteCreatedMocks(): Promise<void>;
}

export const USER_REPOSITORY_FOR_TESTS = Symbol('USER_REPOSITORY_FOR_TESTS');
