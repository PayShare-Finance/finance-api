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
  WishListEntity,
  WishlistStatusEnum,
} from 'libs/shared/src';
import type { ErrorOutputDTO } from 'tests/dto/error.output.dto';
import { mockAuthenticatedUser } from 'tests/helpers/auth.helper';
import { createUser } from 'tests/helpers/user.helper';
import { getFinanceApp } from 'tests/setup/compile-apps';
import type { FindManyItemsOfWishListOutputDTO } from '../dto';

describe('Find many items of wishlist (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let user!: UserEntity;
  let otherUser!: UserEntity;

  const createdTeamIds: number[] = [];

  const createTeam = async (
    overrides: { deactivatedAt?: Date } = {},
  ): Promise<TeamEntity> => {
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

  const createWishlistItem = async (
    team: TeamEntity,
    overrides: {
      name?: string;
      description?: string | null;
      status?: WishlistStatusEnum;
      approvalMessage?: string | null;
    } = {},
  ): Promise<WishListEntity> => {
    const suffix = randomUUID();
    const repository = dataSource.getRepository(WishListEntity);

    return repository.save(
      repository.create({
        teamId: team.id,
        name: overrides.name ?? `Item ${suffix}`,
        description:
          overrides.description === undefined
            ? 'Item description'
            : overrides.description,
        status: overrides.status ?? WishlistStatusEnum.IN_ANALYSIS,
        approvalMessage: overrides.approvalMessage ?? null,
      }),
    );
  };

  const findManyItems = (
    teamSlug: string,
    params: Record<string, string | number> = {},
  ): Promise<Awaited<ReturnType<typeof app.inject>>> => {
    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      searchParams.set(key, String(value));
    }

    const query = searchParams.toString();
    const options: InjectOptions = {
      method: 'GET',
      url: `/api/finance/${teamSlug}/wishlist${query ? `?${query}` : ''}`,
    };

    return app.inject(options);
  };

  const getMessages = (body: ErrorOutputDTO): string[] =>
    Array.isArray(body.message) ? body.message : [body.message];

  const expectBadRequest = (
    response: Awaited<ReturnType<typeof findManyItems>>,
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

  describe('authorization and team membership', () => {
    it('Should return status code 404 when team does not exist', async () => {
      const response = await findManyItems(`missing-team-${randomUUID()}`);

      expect(response.statusCode).toBe(404);
    });

    it('Should return status code 404 when team is deactivated', async () => {
      const team = await createTeam({ deactivatedAt: new Date() });
      await createMembership(user, team);

      const response = await findManyItems(team.slug);

      expect(response.statusCode).toBe(404);
    });

    it('Should return status code 403 when user is not a team member', async () => {
      const team = await createTeam();

      const response = await findManyItems(team.slug);

      expect(response.statusCode).toBe(403);
    });

    it('Should return status code 403 when team membership is inactive', async () => {
      const team = await createTeam();
      await createMembership(user, team, { deactivatedAt: new Date() });

      const response = await findManyItems(team.slug);

      expect(response.statusCode).toBe(403);
    });
  });

  describe('business rules', () => {
    it('Should return only wishlist items of the informed team', async () => {
      const team = await createTeam();
      const otherTeam = await createTeam();
      await createMembership(user, team);
      await createMembership(user, otherTeam);

      const item = await createWishlistItem(team, {
        name: `Item ${randomUUID()}`,
        description: 'Item description',
        status: WishlistStatusEnum.APPROVED,
        approvalMessage: 'Approved',
      });
      await createWishlistItem(otherTeam);
      await createWishlistItem(team);

      const response = await findManyItems(team.slug);
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(2);
      expect(
        body.items.some((wishlistItem) => wishlistItem.id === item.id),
      ).toBe(true);
      expect(
        body.items.every((wishlistItem) => wishlistItem.teamId === team.id),
      ).toBe(true);
    });

    it('Should return the expected item fields', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const item = await createWishlistItem(team, {
        name: 'Monitor 24 polegadas',
        description: 'Monitor para auxiliar nos estudos',
        status: WishlistStatusEnum.REPROVED,
        approvalMessage: 'Preço acima do limite',
      });

      const response = await findManyItems(team.slug);
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.items[0]).toEqual({
        id: item.id,
        teamId: team.id,
        name: item.name,
        description: item.description,
        status: item.status,
        approvalMessage: item.approvalMessage,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      });
      expect(Object.keys(body).sort()).toEqual(['count', 'items']);
    });

    it('Should filter items by name ignoring case', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const prefix = `name-${randomUUID()}`;
      const matchingItem = await createWishlistItem(team, {
        name: `${prefix}-alpha`,
      });
      await createWishlistItem(team, { name: `other-${randomUUID()}` });

      const response = await findManyItems(team.slug, {
        name: prefix.toUpperCase(),
      });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.items.map((item) => item.id)).toEqual([matchingItem.id]);
    });

    it('Should filter items by description', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const prefix = `description-${randomUUID()}`;
      const matchingItem = await createWishlistItem(team, {
        description: `Contains ${prefix} in description`,
      });
      await createWishlistItem(team, {
        description: `Other ${randomUUID()} description`,
      });

      const response = await findManyItems(team.slug, { name: prefix });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.items.map((item) => item.id)).toEqual([matchingItem.id]);
    });

    it('Should return items matching either the name or the description', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const prefix = `search-${randomUUID()}`;
      const nameMatch = await createWishlistItem(team, {
        name: `${prefix}-name`,
      });
      const descriptionMatch = await createWishlistItem(team, {
        name: `unrelated-${randomUUID()}`,
        description: `${prefix}-description`,
      });
      await createWishlistItem(team, {
        name: `unrelated-${randomUUID()}`,
        description: `unrelated-${randomUUID()}`,
      });

      const response = await findManyItems(team.slug, { name: prefix });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(2);
      expect(body.items.map((item) => item.id).sort((a, b) => a - b)).toEqual(
        [nameMatch.id, descriptionMatch.id].sort((a, b) => a - b),
      );
    });

    it('Should filter items by status', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const approvedItem = await createWishlistItem(team, {
        status: WishlistStatusEnum.APPROVED,
      });
      await createWishlistItem(team, {
        status: WishlistStatusEnum.REPROVED,
      });
      await createWishlistItem(team, {
        status: WishlistStatusEnum.BOUGHT,
      });

      const response = await findManyItems(team.slug, {
        status: WishlistStatusEnum.APPROVED,
      });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.items.map((item) => item.id)).toEqual([approvedItem.id]);
      expect(
        body.items.every((item) => item.status === WishlistStatusEnum.APPROVED),
      ).toBe(true);
    });

    it('Should filter items by status combined with name', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const prefix = `combined-${randomUUID()}`;
      const matchingItem = await createWishlistItem(team, {
        name: `${prefix}-matching`,
        status: WishlistStatusEnum.IN_ANALYSIS,
      });
      await createWishlistItem(team, {
        name: `${prefix}-other-status`,
        status: WishlistStatusEnum.APPROVED,
      });
      await createWishlistItem(team, {
        name: `other-${randomUUID()}`,
        status: WishlistStatusEnum.IN_ANALYSIS,
      });

      const response = await findManyItems(team.slug, {
        name: prefix,
        status: WishlistStatusEnum.IN_ANALYSIS,
      });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(1);
      expect(body.items.map((item) => item.id)).toEqual([matchingItem.id]);
    });

    it('Should return an empty list when no item has the informed status', async () => {
      const team = await createTeam();
      await createMembership(user, team);
      await createWishlistItem(team, {
        status: WishlistStatusEnum.IN_ANALYSIS,
      });

      const response = await findManyItems(team.slug, {
        status: WishlistStatusEnum.BOUGHT,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json<FindManyItemsOfWishListOutputDTO>()).toEqual({
        count: 0,
        items: [],
      });
    });

    it('Should return an empty list when no item matches the filter', async () => {
      const team = await createTeam();
      await createMembership(user, team);
      await createWishlistItem(team);

      const response = await findManyItems(team.slug, {
        name: `missing-${randomUUID()}`,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json<FindManyItemsOfWishListOutputDTO>()).toEqual({
        count: 0,
        items: [],
      });
    });

    it('Should not return items from another user team', async () => {
      const otherTeam = await createTeam();
      await createMembership(otherUser, otherTeam);
      await createWishlistItem(otherTeam);

      const userTeam = await createTeam();
      await createMembership(user, userTeam);
      mockAuthenticatedUser(user);

      const response = await findManyItems(otherTeam.slug);

      expect(response.statusCode).toBe(403);
    });
  });

  describe('pagination', () => {
    it('Should apply the default skip and take values', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const items: WishListEntity[] = [];

      for (let index = 0; index < DEFAULT_TAKE + 2; index += 1) {
        items.push(
          await createWishlistItem(team, {
            name: `paged-${index}-${randomUUID()}`,
          }),
        );
      }

      const response = await findManyItems(team.slug);
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(DEFAULT_TAKE + 2);
      expect(body.items).toHaveLength(DEFAULT_TAKE);
      expect(body.items.map((item) => item.id)).toEqual(
        items.slice(0, DEFAULT_TAKE).map((item) => item.id),
      );
    });

    it('Should respect custom skip and take values', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const items: WishListEntity[] = [];

      for (let index = 0; index < 5; index += 1) {
        items.push(
          await createWishlistItem(team, {
            name: `custom-${index}-${randomUUID()}`,
          }),
        );
      }

      const response = await findManyItems(team.slug, { skip: 1, take: 2 });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(5);
      expect(body.items.map((item) => item.id)).toEqual(
        items.slice(1, 3).map((item) => item.id),
      );
    });

    it('Should apply pagination after the text filter', async () => {
      const team = await createTeam();
      await createMembership(user, team);

      const prefix = `filtered-${randomUUID()}`;
      const items: WishListEntity[] = [];

      for (let index = 0; index < 4; index += 1) {
        items.push(
          await createWishlistItem(team, {
            name: `${prefix}-${index}`,
          }),
        );
      }

      const response = await findManyItems(team.slug, {
        name: prefix,
        skip: 1,
        take: 2,
      });
      const body = response.json<FindManyItemsOfWishListOutputDTO>();

      expect(response.statusCode).toBe(200);
      expect(body.count).toBe(4);
      expect(body.items.map((item) => item.id)).toEqual(
        items.slice(1, 3).map((item) => item.id),
      );
    });
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when skip is negative', async () => {
      const response = await findManyItems('any-team', { skip: -1 });

      expectBadRequest(response, 'skip must not be less than 0');
    });

    it('Should return status code 400 when skip is not an integer', async () => {
      const response = await findManyItems('any-team', { skip: 'abc' });

      expectBadRequest(response, 'skip must be an integer number');
    });

    it('Should return status code 400 when skip is not an integer number', async () => {
      const response = await findManyItems('any-team', { skip: '1.5' });

      expectBadRequest(response, 'skip must be an integer number');
    });

    it('Should return status code 400 when take is less than 1', async () => {
      const response = await findManyItems('any-team', { take: 0 });

      expectBadRequest(response, 'take must not be less than 1');
    });

    it('Should return status code 400 when take is not an integer', async () => {
      const response = await findManyItems('any-team', { take: 'abc' });

      expectBadRequest(response, 'take must be an integer number');
    });

    it('Should return status code 400 when an unexpected parameter is sent', async () => {
      const response = await findManyItems('any-team', { userId: user.id });

      expectBadRequest(response, 'property userId should not exist');
    });

    it('Should return status code 400 when status is not a valid value', async () => {
      const response = await findManyItems('any-team', { status: 99 });

      expectBadRequest(response, /status must be one of/);
    });

    it('Should return status code 400 when status is not an integer', async () => {
      const response = await findManyItems('any-team', { status: 'abc' });

      expectBadRequest(response, /status must be one of/);
    });

    it('Should return status code 400 when name exceeds 255 characters', async () => {
      const response = await findManyItems('any-team', {
        name: 'a'.repeat(256),
      });

      expectBadRequest(
        response,
        'name must be shorter than or equal to 255 characters',
      );
    });
  });
});
