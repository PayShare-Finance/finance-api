import { Logger } from '@nestjs/common';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import * as argon2 from 'argon2';
import type { InjectOptions } from 'fastify';
import { DataSource } from 'typeorm';
import { vi } from 'vitest';
import { PasswordHistoryEntity, UserEntity } from 'libs/shared/src';
import type { ErrorOutputDTO } from 'tests/dto/error.output.dto';
import { mockAuthenticatedUser } from 'tests/helpers/auth.helper';
import { createUser } from 'tests/helpers/user.helper';
import { getAuthApp } from 'tests/setup/compile-apps';

describe('Change password (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let user!: UserEntity;
  let currentPasswordHash!: string;

  const currentPassword = 'SenhaAtual123!';

  const changePassword = (payload: Record<string, unknown>) =>
    app.inject({
      method: 'POST',
      url: '/api/auth/reset-password',
      payload,
    } satisfies InjectOptions);

  const getMessages = (body: ErrorOutputDTO): string[] =>
    Array.isArray(body.message) ? body.message : [body.message];

  const expectBadRequest = (
    response: Awaited<ReturnType<typeof changePassword>>,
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

  const dropFailingTrigger = async (): Promise<void> => {
    await dataSource.query(
      'DROP TRIGGER IF EXISTS trg_test_fail_password_history_change ON password_history',
    );
    await dataSource.query(
      'DROP FUNCTION IF EXISTS test_fail_password_history_change()',
    );
  };

  const resetUser = async (): Promise<void> => {
    await dataSource.getRepository(UserEntity).update(user.id, {
      password: currentPasswordHash,
      resetNextLogin: true,
    });
    await dataSource
      .getRepository(PasswordHistoryEntity)
      .delete({ userId: user.id });
  };

  beforeAll(async () => {
    app = await getAuthApp();
    dataSource = app.get(DataSource);
    currentPasswordHash = await argon2.hash(currentPassword);

    user = await createUser(dataSource, {
      password: currentPasswordHash,
      resetNextLogin: true,
    });
  });

  beforeEach(async () => {
    await resetUser();
    mockAuthenticatedUser(user);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await dropFailingTrigger();
  });

  afterAll(async () => {
    await dropFailingTrigger();
    await dataSource.getRepository(UserEntity).delete({ id: user.id });
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when password is missing', async () => {
      const response = await changePassword({});
      const body = expectBadRequest(response, 'password');

      expect(
        getMessages(body).some((message) => message.includes('password')),
      ).toBe(true);
    });

    it.each([
      ['too short', 'Sen1a!'],
      ['without uppercase letter', 'senha123!'],
      ['without lowercase letter', 'SENHA123!'],
      ['without a number', 'SenhaSenha!'],
    ])(
      'Should return status code 400 when password is %s',
      async (_description, password) => {
        const response = await changePassword({ password });

        expectBadRequest(response, 'password must match');
      },
    );

    it('Should return status code 400 when password is not a string', async () => {
      const response = await changePassword({ password: 12345678 });

      expectBadRequest(response, 'password must be a string');
    });
  });

  describe('business rules', () => {
    it('Should return status code 403 when password change is not required', async () => {
      await dataSource
        .getRepository(UserEntity)
        .update(user.id, { resetNextLogin: false });

      const response = await changePassword({ password: 'NovaSenha123!' });

      expect(response.statusCode).toBe(403);
    });

    it('Should return status code 400 when using the current password', async () => {
      const response = await changePassword({ password: currentPassword });

      expectBadRequest(
        response,
        'A senha deve ser diferente das últimas 5 senhas.',
      );
    });

    it('Should reject the current password and any of the last 5 previous passwords', async () => {
      const previousPasswords = [
        'SenhaHist1!',
        'SenhaHist2!',
        'SenhaHist3!',
        'SenhaHist4!',
        'SenhaHist5!',
      ];

      for (const previousPassword of previousPasswords) {
        await setUserPassword(await argon2.hash(previousPassword));
      }

      const currentSixthPassword = 'SenhaHist6!';
      await setUserPassword(await argon2.hash(currentSixthPassword));

      for (const candidate of [...previousPasswords, currentSixthPassword]) {
        const response = await changePassword({ password: candidate });

        expectBadRequest(
          response,
          'A senha deve ser diferente das últimas 5 senhas.',
        );
      }

      const response = await changePassword({ password: 'SenhaNova123!' });

      expect(response.statusCode).toBe(204);
    });

    it('Should serialize concurrent password changes', async () => {
      const passwordA = 'SenhaConcorrenteA123!';
      const passwordB = 'SenhaConcorrenteB123!';

      const responses = await Promise.all([
        changePassword({ password: passwordA }),
        changePassword({ password: passwordB }),
      ]);

      expect(responses.map((response) => response.statusCode).sort()).toEqual([
        204, 403,
      ]);

      const successfulIndex = responses.findIndex(
        (response) => response.statusCode === 204,
      );
      const successfulPassword = successfulIndex === 0 ? passwordA : passwordB;

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.resetNextLogin).toBe(false);
      await expect(
        argon2.verify(savedUser!.password, successfulPassword),
      ).resolves.toBe(true);
      expect(await getPasswordHistoryHashes()).toEqual([currentPasswordHash]);
    });

    it('Should rollback the password update when the password history trigger fails', async () => {
      vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

      await dataSource.query(`
        CREATE OR REPLACE FUNCTION test_fail_password_history_change()
        RETURNS TRIGGER AS $$
        BEGIN
          RAISE EXCEPTION 'password history failure';
        END;
        $$ LANGUAGE plpgsql;
      `);
      await dataSource.query(`
        CREATE TRIGGER trg_test_fail_password_history_change
        BEFORE INSERT ON password_history
        FOR EACH ROW
        EXECUTE FUNCTION test_fail_password_history_change();
      `);

      const response = await changePassword({ password: 'NovaSenha123!' });

      expect(response.statusCode).toBe(500);

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.resetNextLogin).toBe(true);
      expect(savedUser!.password).toBe(currentPasswordHash);
      expect(await getPasswordHistoryHashes()).toEqual([]);
    });
  });

  describe('success cases', () => {
    it('Should return status code 204 and record the previous password in the history', async () => {
      const newPassword = 'NovaSenha123!';

      const response = await changePassword({ password: `  ${newPassword}  ` });

      expect(response.statusCode).toBe(204);

      const savedUser = await dataSource
        .getRepository(UserEntity)
        .findOneBy({ id: user.id });

      expect(savedUser!.resetNextLogin).toBe(false);
      expect(savedUser!.password).not.toBe(newPassword);
      await expect(
        argon2.verify(savedUser!.password, newPassword),
      ).resolves.toBe(true);
      expect(await getPasswordHistoryHashes()).toEqual([currentPasswordHash]);
    });
  });
});
