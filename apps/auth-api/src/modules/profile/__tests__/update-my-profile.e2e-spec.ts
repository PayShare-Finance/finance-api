import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import * as argon2 from 'argon2';
import type { InjectOptions } from 'fastify';
import { randomUUID } from 'node:crypto';
import slugify from 'slugify';
import { DataSource } from 'typeorm';
import { vi } from 'vitest';
import { PasswordHistoryEntity, UserEntity } from 'libs/shared/src';
import type { ErrorOutputDTO } from 'tests/dto/error.output.dto';
import { mockAuthenticatedUser } from 'tests/helpers/auth.helper';
import { createUser } from 'tests/helpers/user.helper';
import { getAuthApp } from 'tests/setup/compile-apps';
import type { UpdateMyProfileOutputDTO } from '../dto';

describe('Update my profile (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let user!: UserEntity;
  let originalPasswordHash!: string;

  const originalName = 'Nome Antigo';
  const originalPassword = 'SenhaAtual123!';
  const originalPixKey = 'antigo@example.com';
  const originalSlug = `user-${randomUUID()}`;
  const originalMail = `user-${randomUUID()}@example.com`;

  const getInjectOptions = (
    payload: Record<string, unknown>,
  ): InjectOptions => ({
    method: 'PATCH',
    url: '/api/auth/profile',
    payload,
  });

  const updateProfile = (payload: Record<string, unknown>) =>
    app.inject(getInjectOptions(payload));

  const getMessages = (body: ErrorOutputDTO): string[] =>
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
    response: Awaited<ReturnType<typeof updateProfile>>,
    expectedMessage: string | RegExp,
  ): ErrorOutputDTO => {
    const body = response.json<ErrorOutputDTO>();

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

  const setUserPassword = async (passwordHash: string): Promise<void> => {
    await dataSource
      .getRepository(UserEntity)
      .update(user.id, { password: passwordHash });
  };

  const getPasswordHistoryHashes = async (): Promise<string[]> => {
    const history = await dataSource.getRepository(PasswordHistoryEntity).find({
      where: { userId: user.id },
      order: { createdAt: 'ASC', id: 'ASC' },
    });

    return history.map((item) => item.passwordHash);
  };

  const resetUser = async (): Promise<void> => {
    await dataSource.getRepository(UserEntity).update(user.id, {
      name: originalName,
      slug: originalSlug,
      mail: originalMail,
      password: originalPasswordHash,
      pixKey: originalPixKey,
      resetNextLogin: false,
    });
    await dataSource
      .getRepository(PasswordHistoryEntity)
      .delete({ userId: user.id });
  };

  beforeAll(async () => {
    app = await getAuthApp();
    dataSource = app.get(DataSource);
    originalPasswordHash = await argon2.hash(originalPassword);

    user = await createUser(dataSource, {
      name: originalName,
      slug: originalSlug,
      mail: originalMail,
      password: originalPasswordHash,
      pixKey: originalPixKey,
    });
  });

  beforeEach(async () => {
    await resetUser();
    mockAuthenticatedUser(user);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await dataSource.getRepository(UserEntity).delete({ id: user.id });
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when no update field is provided', async () => {
      const response = await updateProfile({});
      const body = expectBadRequest(
        response,
        'Informe ao menos um campo para atualização.',
      );

      expect(body.message).toBe('Informe ao menos um campo para atualização.');
    });

    it('Should return status code 400 when name parameter is blank', async () => {
      const response = await updateProfile({ name: '   ' });

      expectBadRequest(response, 'name should not be empty');
    });

    it('Should return status code 400 when name parameter is not a string', async () => {
      const response = await updateProfile({ name: 123 });

      expectBadRequest(response, 'name must be a string');
    });

    it('Should return status code 400 when name exceeds 255 characters', async () => {
      const response = await updateProfile({ name: 'a'.repeat(256) });

      expectBadRequest(
        response,
        'name must be shorter than or equal to 255 characters',
      );
    });

    it.each([
      ['too short', 'Sen1a!'],
      ['without uppercase letter', 'senha123!'],
      ['without lowercase letter', 'SENHA123!'],
      ['without a number', 'SenhaSenha!'],
    ])(
      'Should return status code 400 when password parameter is %s',
      async (_description, password) => {
        const response = await updateProfile({ password });

        expectBadRequest(response, 'password must match');
      },
    );

    it('Should return status code 400 when password parameter is not a string', async () => {
      const response = await updateProfile({ password: 12345678 });

      expectBadRequest(response, 'password must be a string');
    });

    it('Should return status code 400 when pixKey parameter is not a string', async () => {
      const response = await updateProfile({ pixKey: 123456789 });

      expectBadRequest(response, 'pixKey must be a string');
    });

    it('Should return status code 400 when pixKey exceeds 255 characters', async () => {
      const response = await updateProfile({ pixKey: 'a'.repeat(256) });

      expectBadRequest(
        response,
        'pixKey must be shorter than or equal to 255 characters',
      );
    });

    it('Should return status code 400 when mail is sent in the body', async () => {
      const response = await updateProfile({
        name: 'Nome Válido',
        mail: 'novo@example.com',
      });

      expectBadRequest(response, 'property mail should not exist');

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.name).toBe(originalName);
      expect(savedUser!.mail).toBe(originalMail);
    });

    it('Should return status code 400 when an unexpected parameter is sent', async () => {
      const response = await updateProfile({
        name: 'Nome Válido',
        unexpectedField: 'not-allowed',
      });

      expectBadRequest(response, 'property unexpectedField should not exist');
    });
  });

  describe('business rules', () => {
    it('Should return status code 400 when using the current password', async () => {
      const response = await updateProfile({ password: originalPassword });

      expectBadRequest(
        response,
        'A senha deve ser diferente das últimas 5 senhas.',
      );
      expect(await getPasswordHistoryHashes()).toEqual([]);
    });

    it('Should return status code 400 when password was used in the recent history', async () => {
      const previousPassword = 'SenhaAnterior123!';
      const previousPasswordHash = await argon2.hash(previousPassword);

      await setUserPassword(previousPasswordHash);
      await setUserPassword(originalPasswordHash);

      const response = await updateProfile({ password: previousPassword });

      expectBadRequest(
        response,
        'A senha deve ser diferente das últimas 5 senhas.',
      );
    });

    it('Should reject one of the concurrent updates when the same password is sent twice', async () => {
      const newPassword = 'SenhaConcorrente123!';

      const responses = await Promise.all([
        updateProfile({ password: newPassword }),
        updateProfile({ password: newPassword }),
      ]);

      expect(responses.map((response) => response.statusCode).sort()).toEqual([
        200, 400,
      ]);
      expect(await getPasswordHistoryHashes()).toEqual([originalPasswordHash]);
    });
  });

  describe('success cases', () => {
    it('Should return status code 200 when updating only the name', async () => {
      const response = await updateProfile({
        name: '  Novo   Nome  ',
      });
      const body = response.json<UpdateMyProfileOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.id).toBe(user.id);
      expect(body.name).toBe('Novo Nome');
      expect(body.slug).not.toBe(originalSlug);
      expectSlugFromName(body.slug, 'Novo Nome');
      expect(body.mail).toBe(originalMail);
      expect(body.pixKey).toBe(originalPixKey);
      expect(Object.keys(body).sort()).toEqual([
        'createdAt',
        'id',
        'mail',
        'name',
        'pixKey',
        'slug',
        'updatedAt',
      ]);
      expect(body).not.toHaveProperty('password');

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.name).toBe('Novo Nome');
      expect(savedUser!.slug).toBe(body.slug);
      expect(savedUser!.mail).toBe(originalMail);
      expect(savedUser!.pixKey).toBe(originalPixKey);
      expect(await getPasswordHistoryHashes()).toEqual([]);
    });

    it('Should return status code 200 when updating only the pixKey', async () => {
      const response = await updateProfile({
        pixKey: '  novo@example.com  ',
      });
      const body = response.json<UpdateMyProfileOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.name).toBe(originalName);
      expect(body.slug).toBe(originalSlug);
      expect(body.mail).toBe(originalMail);
      expect(body.pixKey).toBe('novo@example.com');

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.name).toBe(originalName);
      expect(savedUser!.pixKey).toBe('novo@example.com');
    });

    it('Should return status code 200 when clearing the pixKey with null', async () => {
      const response = await updateProfile({ pixKey: null });
      const body = response.json<UpdateMyProfileOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.pixKey).toBeNull();

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.pixKey).toBeNull();
    });

    it('Should return status code 200 when updating only the password', async () => {
      const newPassword = 'SenhaNova123!';

      const response = await updateProfile({
        password: `  ${newPassword}  `,
      });
      const body = response.json<UpdateMyProfileOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.name).toBe(originalName);
      expect(body.mail).toBe(originalMail);
      expect(body).not.toHaveProperty('password');

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.password).not.toBe(newPassword);
      await expect(
        argon2.verify(savedUser!.password, newPassword),
      ).resolves.toBe(true);
      expect(await getPasswordHistoryHashes()).toEqual([originalPasswordHash]);
    });

    it('Should return status code 200 when updating name, pixKey and password together', async () => {
      const newPassword = 'OutraSenha123!';
      const response = await updateProfile({
        name: '  Nome   Atualizado  ',
        pixKey: '  pix@example.com  ',
        password: `  ${newPassword}  `,
      });
      const body = response.json<UpdateMyProfileOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.name).toBe('Nome Atualizado');
      expect(body.slug).not.toBe(originalSlug);
      expectSlugFromName(body.slug, 'Nome Atualizado');
      expect(body.mail).toBe(originalMail);
      expect(body.pixKey).toBe('pix@example.com');

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.name).toBe('Nome Atualizado');
      expect(savedUser!.slug).toBe(body.slug);
      expect(savedUser!.mail).toBe(originalMail);
      expect(savedUser!.pixKey).toBe('pix@example.com');
      await expect(
        argon2.verify(savedUser!.password, newPassword),
      ).resolves.toBe(true);
      expect(await getPasswordHistoryHashes()).toEqual([originalPasswordHash]);
    });
  });
});
