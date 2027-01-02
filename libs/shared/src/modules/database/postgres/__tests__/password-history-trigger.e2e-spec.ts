import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DataSource } from 'typeorm';
import { PasswordHistoryEntity, UserEntity } from 'libs/shared/src';
import { createUser } from 'tests/helpers/user.helper';
import { getAuthApp } from 'tests/setup/compile-apps';

describe('Password history trigger (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let user!: UserEntity;
  let otherUser!: UserEntity;

  const getHistoryHashes = async (userId: number): Promise<string[]> => {
    const history = await dataSource.getRepository(PasswordHistoryEntity).find({
      where: { userId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });

    return history.map((item) => item.passwordHash);
  };

  const updateUserPassword = async (
    userId: number,
    password: string,
  ): Promise<void> => {
    await dataSource.getRepository(UserEntity).update(userId, { password });
  };

  const dropFailingTrigger = async (): Promise<void> => {
    await dataSource.query(
      'DROP TRIGGER IF EXISTS trg_test_fail_password_history ON password_history',
    );
    await dataSource.query(
      'DROP FUNCTION IF EXISTS test_fail_password_history()',
    );
  };

  const resetUser = async (
    targetUser: UserEntity,
    password: string,
  ): Promise<void> => {
    await dataSource
      .getRepository(UserEntity)
      .update(targetUser.id, { password });
    await dataSource
      .getRepository(PasswordHistoryEntity)
      .delete({ userId: targetUser.id });
  };

  beforeAll(async () => {
    app = await getAuthApp();
    dataSource = app.get(DataSource);

    user = await createUser(dataSource, { password: 'hash-0' });
    otherUser = await createUser(dataSource, { password: 'other-hash-0' });
  });

  beforeEach(async () => {
    await resetUser(user, 'hash-0');
    await resetUser(otherUser, 'other-hash-0');
  });

  afterEach(async () => {
    await dropFailingTrigger();
  });

  afterAll(async () => {
    await dropFailingTrigger();
    await dataSource.getRepository(UserEntity).delete({ id: user.id });
    await dataSource.getRepository(UserEntity).delete({ id: otherUser.id });
  });

  it('Should record the previous hash when the password changes', async () => {
    await updateUserPassword(user.id, 'hash-1');

    expect(await getHistoryHashes(user.id)).toEqual(['hash-0']);
  });

  it('Should not record history when only other user fields change', async () => {
    await dataSource
      .getRepository(UserEntity)
      .update(user.id, { name: 'Outro Nome' });

    expect(await getHistoryHashes(user.id)).toEqual([]);
  });

  it('Should not record history when the password hash is unchanged', async () => {
    await updateUserPassword(user.id, 'hash-0');

    expect(await getHistoryHashes(user.id)).toEqual([]);
  });

  it('Should keep at most 5 hashes and remove the oldest one', async () => {
    for (let index = 1; index <= 6; index++) {
      await updateUserPassword(user.id, `hash-${index}`);
    }

    expect(await getHistoryHashes(user.id)).toEqual([
      'hash-1',
      'hash-2',
      'hash-3',
      'hash-4',
      'hash-5',
    ]);
  });

  it('Should preserve the history of other users', async () => {
    await updateUserPassword(user.id, 'hash-1');
    await updateUserPassword(user.id, 'hash-2');
    await updateUserPassword(otherUser.id, 'other-hash-1');

    expect(await getHistoryHashes(user.id)).toEqual(['hash-0', 'hash-1']);
    expect(await getHistoryHashes(otherUser.id)).toEqual(['other-hash-0']);
  });

  it('Should rollback the user update when the trigger fails', async () => {
    await dataSource.query(`
      CREATE OR REPLACE FUNCTION test_fail_password_history()
      RETURNS TRIGGER AS $$
      BEGIN
        RAISE EXCEPTION 'password history failure';
      END;
      $$ LANGUAGE plpgsql;
    `);
    await dataSource.query(`
      CREATE TRIGGER trg_test_fail_password_history
      BEFORE INSERT ON password_history
      FOR EACH ROW
      EXECUTE FUNCTION test_fail_password_history();
    `);

    await expect(updateUserPassword(user.id, 'hash-1')).rejects.toThrow(
      /password history failure/i,
    );

    const savedUser = await dataSource
      .getRepository(UserEntity)
      .findOneBy({ id: user.id });

    expect(savedUser!.password).toBe('hash-0');
    expect(await getHistoryHashes(user.id)).toEqual([]);
  });
});
