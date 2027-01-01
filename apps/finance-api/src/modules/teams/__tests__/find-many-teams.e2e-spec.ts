import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { InjectOptions } from 'fastify';
import { randomUUID } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import { vi } from 'vitest';
import {
  DEFAULT_TAKE,
  TeamEntity,
  UserEntity,
  UserTeamEntity,
} from 'libs/shared/src';
import type { ErrorOutputDTO } from 'tests/dto/error.output.dto';
import { mockAuthenticatedUser } from 'tests/helpers/auth.helper';
import { createUser } from 'tests/helpers/user.helper';
import { getFinanceApp } from 'tests/setup/compile-apps';
import type { FindManyTeamsOutputDTO } from '../dto';

describe('Find many teams (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let user!: UserEntity;
  let otherUser!: UserEntity;

  const createdTeamIds: number[] = [];

  const createTeam = async (
    overrides: {
      name?: string;
      description?: string | null;
      deactivatedAt?: Date | null;
    } = {},
  ): Promise<TeamEntity> => {
    const suffix = randomUUID();
    const repository = dataSource.getRepository(TeamEntity);
    const team = await repository.save(
      repository.create({
        name: overrides.name ?? `Team ${suffix}`,
        slug: `team-${suffix}`,
        description:
          overrides.description === undefined
            ? 'Team description'
            : overrides.description,
        code: suffix.slice(0, 12),
        deactivatedAt: overrides.deactivatedAt ?? null,
      }),
    );

    createdTeamIds.push(team.id);
    return team;
  };

  const createMembership = async (
    member: UserEntity,
    team: TeamEntity,
    overrides: { deactivatedAt?: Date } = {},
  ): Promise<UserTeamEntity> => {
    const repository = dataSource.getRepository(UserTeamEntity);

    return repository.save(
      repository.create({
        userId: member.id,
        teamId: team.id,
        isAdmin: false,
        deactivatedAt: overrides.deactivatedAt ?? null,
      }),
    );
  };

  const findManyTeams = (
    params: Record<string, string | number> = {},
  ): Promise<Awaited<ReturnType<typeof app.inject>>> => {
    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      searchParams.set(key, String(value));
    }

    const query = searchParams.toString();
    const options: InjectOptions = {
      method: 'GET',
      url: `/api/finance/teams${query ? `?${query}` : ''}`,
    };

    return app.inject(options);
  };

  const getMessages = (body: ErrorOutputDTO): string[] =>
    Array.isArray(body.message) ? body.message : [body.message];

  const expectBadRequest = (
    response: Awaited<ReturnType<typeof findManyTeams>>,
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
    if (createdTeamIds.length > 0)
      await dataSource
        .getRepository(TeamEntity)
        .delete({ id: In(createdTeamIds) });
  };

  beforeAll(async () => {
    app = await getFinanceApp();
    dataSource = app.get(DataSource);
    user = await createUser(dataSource);
    otherUser = await createUser(dataSource);
  });

  beforeEach(() => {
    mockAuthenticatedUser(user);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await cleanup();
  });

  afterAll(async () => {
    await dataSource
      .getRepository(UserEntity)
      .delete({ id: In([user.id, otherUser.id]) });
  });

  describe('business rules', () => {
    it('Should return only active teams where the authenticated user is an active member', async () => {
      const activeTeam = await createTeam();
      const inactiveTeam = await createTeam({ deactivatedAt: new Date() });
      const inactiveMembershipTeam = await createTeam();
      const otherUserTeam = await createTeam();
      const withoutMembershipTeam = await createTeam();

      await createMembership(user, activeTeam);
      await createMembership(user, inactiveTeam);
      await createMembership(user, inactiveMembershipTeam, {
        deactivatedAt: new Date(),
      });
      await createMembership(otherUser, otherUserTeam);

      const response = await findManyTeams();
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.teams.map((team) => team.id)).toEqual([activeTeam.id]);

      expect(withoutMembershipTeam.id).toBeDefined();
      expect(body.teams[0]).toEqual({
        id: activeTeam.id,
        name: activeTeam.name,
        slug: activeTeam.slug,
        description: activeTeam.description,
        code: activeTeam.code,
        createdAt: activeTeam.createdAt.toISOString(),
        updatedAt: activeTeam.updatedAt.toISOString(),
      });
    });

    it('Should filter teams by name', async () => {
      const prefix = `name-${randomUUID()}`;
      const matchingTeam = await createTeam({ name: `${prefix}-alpha` });
      const otherTeam = await createTeam({ name: `other-${randomUUID()}` });

      await createMembership(user, matchingTeam);
      await createMembership(user, otherTeam);

      const response = await findManyTeams({ name: prefix.toUpperCase() });
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.teams.map((team) => team.id)).toEqual([matchingTeam.id]);
    });

    it('Should filter teams by description', async () => {
      const prefix = `description-${randomUUID()}`;
      const matchingTeam = await createTeam({
        description: `Contains ${prefix} in description`,
      });
      const otherTeam = await createTeam({
        description: `Other ${randomUUID()} description`,
      });

      await createMembership(user, matchingTeam);
      await createMembership(user, otherTeam);

      const response = await findManyTeams({ name: prefix });
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.teams.map((team) => team.id)).toEqual([matchingTeam.id]);
    });

    it('Should return teams matching either the name or the description', async () => {
      const prefix = `search-${randomUUID()}`;
      const nameMatch = await createTeam({ name: `${prefix}-name` });
      const descriptionMatch = await createTeam({
        name: `unrelated-${randomUUID()}`,
        description: `${prefix}-description`,
      });
      const otherTeam = await createTeam({
        name: `unrelated-${randomUUID()}`,
        description: `unrelated-${randomUUID()}`,
      });

      await createMembership(user, nameMatch);
      await createMembership(user, descriptionMatch);
      await createMembership(user, otherTeam);

      const response = await findManyTeams({ name: prefix });
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(2);
      expect(body.teams.map((team) => team.id).sort((a, b) => a - b)).toEqual(
        [nameMatch.id, descriptionMatch.id].sort((a, b) => a - b),
      );
    });

    it('Should not return teams from another user when filtering', async () => {
      const prefix = `shared-${randomUUID()}`;
      const otherUserTeam = await createTeam({ name: `${prefix}-other` });

      await createMembership(otherUser, otherUserTeam);

      const response = await findManyTeams({ name: prefix });

      expect(response.statusCode).toBe(200);
      expect(response.json<FindManyTeamsOutputDTO>()).toEqual({
        count: 0,
        teams: [],
      });
    });

    it('Should return an empty list when no team matches the filters', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const response = await findManyTeams({ name: `missing-${randomUUID()}` });

      expect(response.statusCode).toBe(200);
      expect(response.json<FindManyTeamsOutputDTO>()).toEqual({
        count: 0,
        teams: [],
      });
    });
  });

  describe('pagination', () => {
    it('Should apply the default skip and take values', async () => {
      const teams: TeamEntity[] = [];

      for (let index = 0; index < DEFAULT_TAKE + 2; index += 1) {
        const team = await createTeam({
          name: `paged-${index}-${randomUUID()}`,
        });
        await createMembership(user, team);
        teams.push(team);
      }

      const response = await findManyTeams();
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(DEFAULT_TAKE + 2);
      expect(body.teams).toHaveLength(DEFAULT_TAKE);
      expect(body.teams.map((team) => team.id)).toEqual(
        teams.slice(0, DEFAULT_TAKE).map((team) => team.id),
      );
    });

    it('Should respect custom skip and take values', async () => {
      const teams: TeamEntity[] = [];

      for (let index = 0; index < 5; index += 1) {
        const team = await createTeam({
          name: `custom-${index}-${randomUUID()}`,
        });
        await createMembership(user, team);
        teams.push(team);
      }

      const response = await findManyTeams({ skip: 1, take: 2 });
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(5);
      expect(body.teams.map((team) => team.id)).toEqual(
        teams.slice(1, 3).map((team) => team.id),
      );
    });

    it('Should apply pagination after the text filter', async () => {
      const prefix = `filtered-${randomUUID()}`;
      const teams: TeamEntity[] = [];

      for (let index = 0; index < 4; index += 1) {
        const team = await createTeam({ name: `${prefix}-${index}` });
        await createMembership(user, team);
        teams.push(team);
      }

      const response = await findManyTeams({ name: prefix, skip: 1, take: 2 });
      const body = response.json<FindManyTeamsOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(4);
      expect(body.teams.map((team) => team.id)).toEqual(
        teams.slice(1, 3).map((team) => team.id),
      );
    });
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when skip is negative', async () => {
      const response = await findManyTeams({ skip: -1 });

      expectBadRequest(response, 'skip must not be less than 0');
    });

    it('Should return status code 400 when skip is not an integer', async () => {
      const response = await findManyTeams({ skip: 'abc' });

      expectBadRequest(response, 'skip must be an integer number');
    });

    it('Should return status code 400 when skip is not an integer number', async () => {
      const response = await findManyTeams({ skip: '1.5' });

      expectBadRequest(response, 'skip must be an integer number');
    });

    it('Should return status code 400 when take is less than 1', async () => {
      const response = await findManyTeams({ take: 0 });

      expectBadRequest(response, 'take must not be less than 1');
    });

    it('Should return status code 400 when take is not an integer', async () => {
      const response = await findManyTeams({ take: 'abc' });

      expectBadRequest(response, 'take must be an integer number');
    });

    it('Should return status code 400 when an unexpected parameter is sent', async () => {
      const response = await findManyTeams({ userId: user.id });

      expectBadRequest(response, 'property userId should not exist');
    });

    it('Should return status code 400 when name exceeds 255 characters', async () => {
      const response = await findManyTeams({ name: 'a'.repeat(256) });

      expectBadRequest(
        response,
        'name must be shorter than or equal to 255 characters',
      );
    });
  });
});
