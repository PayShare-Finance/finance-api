import { faker } from '@faker-js/faker';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { UserEntity } from 'libs/shared/src';

export type CreateUserHelperOverrides = {
  name?: string;
  slug?: string;
  mail?: string;
  password?: string;
  pixKey?: string | null;
  resetNextLogin?: boolean;
  deactivatedAt?: Date | null;
};

export const createUser = async (
  dataSource: DataSource,
  overrides: CreateUserHelperOverrides = {},
): Promise<UserEntity> => {
  const suffix = randomUUID();
  const repository = dataSource.getRepository(UserEntity);

  return repository.save(
    repository.create({
      name: overrides.name ?? faker.person.fullName(),
      slug: overrides.slug ?? `user-${suffix}`,
      mail: overrides.mail ?? `user-${suffix}@example.com`,
      password: overrides.password ?? 'hashed-password',
      resetNextLogin: overrides.resetNextLogin ?? false,
      pixKey: overrides.pixKey ?? null,
      deactivatedAt: overrides.deactivatedAt ?? null,
    }),
  );
};
