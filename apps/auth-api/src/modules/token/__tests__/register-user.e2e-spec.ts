import { faker } from '@faker-js/faker';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import * as argon2 from 'argon2';
import { randomUUID } from 'node:crypto';
import { InjectOptions } from 'fastify';
import {
  USER_REPOSITORY_FOR_TESTS,
  UserEntity,
  UserRepositoryForTests,
} from 'libs/shared/src';
import slugify from 'slugify';
import {
  createUniqueMail,
  createUserName,
  createValidUserPayload,
  DEFAULT_USER_PASSWORD,
} from 'tests/fixtures/users.fixture';
import { getAuthApp } from 'tests/setup/compile-apps';
import { DataSource, In } from 'typeorm';

type RegisterUserResponse = {
  id: number;
  name: string;
  slug: string;
  mail: string;
  pixKey?: string;
  password?: string;
};

type ErrorResponse = {
  statusCode: number;
  error: string;
  message: string | string[];
};

describe('Register user (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let userRepositoryForTests!: UserRepositoryForTests;
  const createdMails = new Set<string>();

  const getInjectOptions = (
    payload?: Record<string, unknown>,
  ): InjectOptions => ({
    method: 'POST',
    url: '/api/auth/register',
    ...(payload !== undefined ? { payload } : {}),
  });

  const register = (payload?: Record<string, unknown>) =>
    app.inject(getInjectOptions(payload));

  const getMessages = (body: ErrorResponse): string[] =>
    Array.isArray(body.message) ? body.message : [body.message];

  const normalizeName = (name: string): string =>
    name.trim().replace(/\s+/g, ' ');

  const escapeRegExp = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const expectSlugFromName = (slug: string, name: string): void => {
    const expectedPrefix = slugify(normalizeName(name).slice(0, 30), {
      lower: true,
    });

    expect(slug).toMatch(
      new RegExp(`^${escapeRegExp(expectedPrefix)}-[a-z0-9]+$`),
    );
  };

  const expectBadRequest = (
    response: Awaited<ReturnType<typeof register>>,
    expectedMessage: string | RegExp,
  ): ErrorResponse => {
    const body = response.json<ErrorResponse>();

    expect(response.statusCode).toBe(400);
    expect(body.statusCode).toBe(400);
    expect(body.error).toBe('Bad Request');

    const messages = getMessages(body);
    expect(
      messages.some((message) =>
        typeof expectedMessage === 'string'
          ? message.includes(expectedMessage)
          : expectedMessage.test(message),
      ),
    ).toBe(true);

    return body;
  };

  const expectValidationErrors = (
    body: ErrorResponse,
    expectedMessages: string[],
  ): void => {
    expect(body.statusCode).toBe(400);
    expect(body.error).toBe('Bad Request');

    const messages = getMessages(body);
    for (const expectedMessage of expectedMessages) {
      expect(
        messages.some((message) => message.includes(expectedMessage)),
      ).toBe(true);
    }
  };

  const expectCreatedUser = async (
    mail: string,
    expected: {
      name: string;
      pixKey?: string | null;
    },
  ): Promise<UserEntity> => {
    const savedUser = await dataSource
      .getRepository(UserEntity)
      .findOneBy({ mail });

    expect(savedUser).not.toBeNull();
    expect(savedUser!.name).toBe(expected.name);
    expect(savedUser!.pixKey).toBe(expected.pixKey ?? null);

    return savedUser!;
  };

  const cleanupCreatedUsers = async (): Promise<void> => {
    const mails = [...createdMails];
    createdMails.clear();

    const cleanupTasks: Promise<unknown>[] = [
      userRepositoryForTests.deleteCreatedMocks(),
    ];

    if (mails.length > 0) {
      cleanupTasks.push(
        dataSource.getRepository(UserEntity).delete({ mail: In(mails) }),
      );
    }

    const results = await Promise.allSettled(cleanupTasks);
    const failure = results.find((result) => result.status === 'rejected');

    if (failure?.status === 'rejected') {
      const reason: unknown = failure.reason;
      throw reason instanceof Error ? reason : new Error(String(reason));
    }
  };

  beforeAll(async () => {
    app = await getAuthApp();
    dataSource = app.get(DataSource);
    userRepositoryForTests = app.get(USER_REPOSITORY_FOR_TESTS);
  });

  afterEach(async () => {
    await cleanupCreatedUsers();
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when required parameters are missing', async () => {
      const response = await register({});
      const body = response.json<ErrorResponse>();

      expect(response.statusCode).toBe(400);
      expectValidationErrors(body, ['name', 'mail', 'password']);
    });

    it('Should return status code 400 when name parameter is blank', async () => {
      const response = await register(createValidUserPayload({ name: '   ' }));

      expectBadRequest(response, 'name should not be empty');
    });

    it('Should return status code 400 when name parameter is not a string', async () => {
      const response = await register(createValidUserPayload({ name: 123 }));

      expectBadRequest(response, 'name must be a string');
    });

    it('Should return status code 400 when mail parameter is invalid', async () => {
      const response = await register(
        createValidUserPayload({ mail: 'invalid-mail' }),
      );

      expectBadRequest(response, 'mail must be an email');
    });

    it('Should return status code 400 when mail parameter is not a string', async () => {
      const response = await register(createValidUserPayload({ mail: 123 }));

      expectBadRequest(response, 'mail must be an email');
    });

    it.each([
      ['too short', 'Sen1a!'],
      ['without uppercase letter', 'senha123!'],
      ['without lowercase letter', 'SENHA123!'],
      ['without a number', 'SenhaSenha!'],
    ])(
      'Should return status code 400 when password parameter is %s',
      async (_description, password) => {
        const response = await register(createValidUserPayload({ password }));

        expectBadRequest(response, 'password must match');
      },
    );

    it('Should return status code 400 when password parameter is not a string', async () => {
      const response = await register(
        createValidUserPayload({ password: 12345678 }),
      );

      expectBadRequest(response, 'password must be a string');
    });

    it('Should return status code 400 when pixKey parameter is not a string', async () => {
      const response = await register(
        createValidUserPayload({ pixKey: 123456789 }),
      );

      expectBadRequest(response, 'pixKey must be a string');
    });

    it('Should return status code 400 when unexpectedField parameter is not allowed', async () => {
      const response = await register(
        createValidUserPayload({ unexpectedField: 'not-allowed' }),
      );

      expectBadRequest(response, 'property unexpectedField should not exist');
    });
  });

  describe('exceptions', () => {
    it('Should return status code 400 when mail parameter is already registered', async () => {
      const mail = createUniqueMail('duplicate');
      const name = createUserName();

      await userRepositoryForTests.createUser({
        name,
        slug: `${slugify(name, { lower: true })}-${randomUUID()}`,
        mail,
        password: 'hashed-password',
      });

      const response = await register(
        createValidUserPayload({
          mail: `  ${mail.toUpperCase()}  `,
        }),
      );
      const body = expectBadRequest(
        response,
        'Não é possível criar uma conta com esse e-mail.',
      );

      expect(body.message).toBe(
        'Não é possível criar uma conta com esse e-mail.',
      );
    });
  });

  describe('success cases', () => {
    it('Should return status code 201 when all parameters are valid', async () => {
      const mail = createUniqueMail('success');
      createdMails.add(mail);

      const rawName = createUserName().replace(/\s+/g, '   ');
      const expectedName = normalizeName(rawName);
      const pixKey = faker.internet
        .email({ provider: 'pix.example.com' })
        .toLowerCase();

      const response = await register(
        createValidUserPayload({
          name: `  ${rawName}  `,
          mail: `  ${mail.toUpperCase()}  `,
          password: `  ${DEFAULT_USER_PASSWORD}  `,
          pixKey: `  ${pixKey}  `,
        }),
      );
      const body = response.json<RegisterUserResponse>();

      expect(response.statusCode).toBe(201);
      expect(Number.isInteger(body.id)).toBe(true);
      expect(body.id).toBeGreaterThan(0);
      expect(body.name).toBe(expectedName);
      expectSlugFromName(body.slug, expectedName);
      expect(body.mail).toBe(mail);
      expect(body.pixKey).toBe(pixKey);
      expect(Object.keys(body).sort()).toEqual([
        'id',
        'mail',
        'name',
        'pixKey',
        'slug',
      ]);
      expect(body).not.toHaveProperty('password');

      const savedUser = await expectCreatedUser(mail, {
        name: expectedName,
        pixKey,
      });

      expect(savedUser.slug).toBe(body.slug);
      expect(savedUser.resetNextLogin).toBe(false);
      expect(savedUser.password).not.toBe(DEFAULT_USER_PASSWORD);
      await expect(
        argon2.verify(savedUser.password, DEFAULT_USER_PASSWORD),
      ).resolves.toBe(true);
    });

    it('Should return status code 201 when name parameter contains special characters', async () => {
      const mail = createUniqueMail('special-name');
      createdMails.add(mail);

      const rawName = `${faker.person.firstName()}   &   ${faker.person.lastName()}`;
      const expectedName = normalizeName(rawName);

      const response = await register(
        createValidUserPayload({
          name: rawName,
          mail,
        }),
      );
      const body = response.json<RegisterUserResponse>();

      expect(response.statusCode).toBe(201);
      expect(body.name).toBe(expectedName);
      expect(body.name).toContain(' & ');
      expectSlugFromName(body.slug, expectedName);
      expect(body.mail).toBe(mail);
      expect(Object.keys(body).sort()).toEqual(['id', 'mail', 'name', 'slug']);

      const savedUser = await expectCreatedUser(mail, {
        name: expectedName,
      });

      expect(savedUser.slug).toBe(body.slug);
    });

    it('Should return status code 201 when optional pixKey parameter is omitted', async () => {
      const mail = createUniqueMail('without-pix');
      createdMails.add(mail);
      const name = normalizeName(createUserName());

      const response = await register(
        createValidUserPayload({
          name,
          mail,
        }),
      );
      const body = response.json<RegisterUserResponse>();

      expect(response.statusCode).toBe(201);
      expect(body.name).toBe(name);
      expectSlugFromName(body.slug, name);
      expect(body.mail).toBe(mail);
      expect(Object.keys(body).sort()).toEqual(['id', 'mail', 'name', 'slug']);
      expect(body).not.toHaveProperty('pixKey');
      expect(body).not.toHaveProperty('password');

      await expectCreatedUser(mail, {
        name,
      });
    });

    it('Should return status code 201 when pixKey parameter is empty', async () => {
      const mail = createUniqueMail('empty-pix');
      createdMails.add(mail);
      const name = normalizeName(createUserName());

      const response = await register(
        createValidUserPayload({
          name,
          mail,
          pixKey: '   ',
        }),
      );
      const body = response.json<RegisterUserResponse>();

      expect(response.statusCode).toBe(201);
      expect(body.pixKey).toBe('');
      expect(body.mail).toBe(mail);

      await expectCreatedUser(mail, {
        name,
        pixKey: '',
      });
    });

    it('Should return status code 201 when pixKey parameter is null', async () => {
      const mail = createUniqueMail('null-pix');
      createdMails.add(mail);
      const name = normalizeName(createUserName());

      const response = await register(
        createValidUserPayload({
          name,
          mail,
          pixKey: null,
        }),
      );
      const body = response.json<RegisterUserResponse>();

      expect(response.statusCode).toBe(201);
      expect(body.mail).toBe(mail);
      expect(body).not.toHaveProperty('pixKey');

      await expectCreatedUser(mail, {
        name,
        pixKey: null,
      });
    });
  });
});
