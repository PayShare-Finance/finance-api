import { faker } from '@faker-js/faker';
import { randomUUID } from 'node:crypto';

export const DEFAULT_USER_PASSWORD = 'Senha123!';

export const createUniqueMail = (label = 'user'): string =>
  faker.internet
    .email({
      firstName: label,
      lastName: randomUUID(),
      provider: 'example.com',
    })
    .toLowerCase();

export const createUserName = (): string => faker.person.fullName();

export type UserPayload = {
  name: string;
  mail: string;
  password: string;
  pixKey?: string;
} & Record<string, unknown>;

export const createValidUserPayload = (
  overrides: Record<string, unknown> = {},
): UserPayload => ({
  name: createUserName(),
  mail: createUniqueMail(),
  password: DEFAULT_USER_PASSWORD,
  ...overrides,
});
