import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { InjectOptions } from 'fastify';
import { randomUUID } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import { vi } from 'vitest';
import {
  TeamEntity,
  UserEntity,
  UserTeamEntity,
  WishListEntity,
  WishlistStatusEnum,
} from 'libs/shared/src';
import type { ErrorOutputDTO } from 'tests/dto/error.output.dto';
import { mockAuthenticatedUser } from 'tests/helpers/auth.helper';
import { createUser } from 'tests/helpers/user.helper';
import { getFinanceApp } from 'tests/setup/compile-apps';
import type { UpsertWishlistOutputDTO } from '../dto';

describe('Upsert wishlist item (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let user!: UserEntity;

  const createdTeamIds: number[] = [];

  const createTeam = async (overrides: { deactivatedAt?: Date } = {}) => {
    const suffix = randomUUID();
    const repository = dataSource.getRepository(TeamEntity);
    const team = await repository.save(
      repository.create({
        name: `Team ${suffix}`,
        slug: `team-${suffix}`,
        description: 'Team description',
        code: suffix.slice(0, 12),
        deactivatedAt: overrides.deactivatedAt ?? null,
      }),
    );

    createdTeamIds.push(team.id);
    return team;
  };

  const createMembership = async (
    user: UserEntity,
    team: TeamEntity,
    overrides: { deactivatedAt?: Date } = {},
  ): Promise<UserTeamEntity> => {
    const repository = dataSource.getRepository(UserTeamEntity);

    return repository.save(
      repository.create({
        userId: user.id,
        teamId: team.id,
        isAdmin: false,
        deactivatedAt: overrides.deactivatedAt ?? null,
      }),
    );
  };

  const getInjectOptions = (
    teamSlug: string,
    payload: Record<string, unknown>,
  ): InjectOptions => ({
    method: 'POST',
    url: `/api/finance/${teamSlug}/wishlist`,
    payload,
  });

  const upsertWishlist = (teamSlug: string, payload: Record<string, unknown>) =>
    app.inject(getInjectOptions(teamSlug, payload));

  const getMessages = (body: ErrorOutputDTO): string[] =>
    Array.isArray(body.message) ? body.message : [body.message];

  const expectBadRequest = (
    response: Awaited<ReturnType<typeof upsertWishlist>>,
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

  const cleanup = async (): Promise<void> => {
    const teamIds = createdTeamIds.splice(0);

    if (teamIds.length > 0) {
      await dataSource.getRepository(TeamEntity).delete({ id: In(teamIds) });
    }
  };

  beforeAll(async () => {
    app = await getFinanceApp();
    dataSource = app.get(DataSource);
    user = await createUser(dataSource);
  });

  beforeEach(() => {
    mockAuthenticatedUser(user);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await cleanup();
  });

  afterAll(async () => {
    await cleanup();
    await dataSource.getRepository(UserEntity).delete({ id: user.id });
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when required parameters are missing', async () => {
      const response = await upsertWishlist('any-team', {});
      const body = response.json<ErrorOutputDTO>();

      expect(response.statusCode).toBe(400);
      const messages = getMessages(body);
      expect(messages.some((message) => message.includes('name'))).toBe(true);
    });

    it('Should return status code 400 when teamId is sent in the body', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, {
        teamId: team.id,
        name: 'Monitor',
      });

      expectBadRequest(response, 'property teamId should not exist');
    });

    it('Should return status code 400 when name parameter is blank', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, { name: '   ' });

      expectBadRequest(response, 'name should not be empty');
    });

    it('Should return status code 400 when name parameter is not a string', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, { name: 123 });

      expectBadRequest(response, 'name must be a string');
    });

    it('Should return status code 400 when name exceeds 255 characters', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, {
        name: 'a'.repeat(256),
      });

      expectBadRequest(
        response,
        'name must be shorter than or equal to 255 characters',
      );
    });

    it('Should return status code 400 when description is not a string', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, {
        name: 'Monitor',
        description: 123,
      });

      expectBadRequest(response, 'description must be a string');
    });

    it('Should return status code 400 when description exceeds 320 characters', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, {
        name: 'Monitor',
        description: 'a'.repeat(321),
      });

      expectBadRequest(
        response,
        'description must be shorter than or equal to 320 characters',
      );
    });

    it('Should return status code 400 when unexpected parameter is sent', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, {
        name: 'Monitor',
        estimatedPrice: 100,
      });

      expectBadRequest(response, 'property estimatedPrice should not exist');
    });
  });

  describe('authorization and team membership', () => {
    it('Should return status code 403 when user is not a team member', async () => {
      const team = await createTeam();

      const response = await upsertWishlist(team.slug, { name: 'Monitor' });

      expect(response.statusCode).toBe(403);
      expect(
        await dataSource.getRepository(WishListEntity).countBy({
          teamId: team.id,
        }),
      ).toBe(0);
    });

    it('Should return status code 403 when team membership is inactive', async () => {
      const team = await createTeam();
      await createMembership(user, team, { deactivatedAt: new Date() });

      const response = await upsertWishlist(team.slug, { name: 'Monitor' });

      expect(response.statusCode).toBe(403);
      expect(
        await dataSource.getRepository(WishListEntity).countBy({
          teamId: team.id,
        }),
      ).toBe(0);
    });

    it('Should return status code 404 when team does not exist', async () => {
      const response = await upsertWishlist(`missing-team-${randomUUID()}`, {
        name: 'Monitor',
      });

      expect(response.statusCode).toBe(404);
    });

    it('Should return status code 404 when team is deactivated', async () => {
      const team = await createTeam({ deactivatedAt: new Date() });
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, { name: 'Monitor' });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('success cases', () => {
    it('Should return status code 201 when active member adds a wishlist item', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, {
        name: '  Monitor 24 polegadas  ',
        description: '  Monitor para auxiliar nos estudos  ',
      });
      const body = response.json<UpsertWishlistOutputDTO>();

      expect(response.statusCode).toBe(201);
      expect(Number.isInteger(body.id)).toBe(true);
      expect(body.id).toBeGreaterThan(0);
      expect(body.teamId).toBe(team.id);
      expect(body.name).toBe('Monitor 24 polegadas');
      expect(body.description).toBe('Monitor para auxiliar nos estudos');
      expect(body.status).toBe(WishlistStatusEnum.IN_ANALYSIS);
      expect(body.approvalMessage).toBeNull();
      expect(Object.keys(body).sort()).toEqual([
        'approvalMessage',
        'createdAt',
        'description',
        'id',
        'name',
        'status',
        'teamId',
        'updatedAt',
      ]);

      const saved = await dataSource
        .getRepository(WishListEntity)
        .findOneBy({ id: body.id });

      expect(saved).not.toBeNull();
      expect(saved!.teamId).toBe(team.id);
      expect(saved!.name).toBe('Monitor 24 polegadas');
      expect(saved!.description).toBe('Monitor para auxiliar nos estudos');
      expect(saved!.status).toBe(WishlistStatusEnum.IN_ANALYSIS);
      expect(saved!.approvalMessage).toBeNull();
    });

    it('Should return status code 201 when description is omitted', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(team.slug, { name: 'Monitor' });
      const body = response.json<UpsertWishlistOutputDTO>();

      expect(response.statusCode).toBe(201);
      expect(body.description).toBeNull();
      expect(body.status).toBe(WishlistStatusEnum.IN_ANALYSIS);
    });
  });
});
