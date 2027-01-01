import { faker } from '@faker-js/faker';
import { JwtService } from '@nestjs/jwt';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { InjectOptions } from 'fastify';
import { randomUUID } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import {
  PurchaseEntity,
  TeamEntity,
  UserEntity,
  UserTeamEntity,
  WishListEntity,
  WishlistStatusEnum,
} from 'libs/shared/src';
import { getFinanceApp } from 'tests/setup/compile-apps';

type WishlistResponse = {
  id: number;
  teamId: number;
  name: string;
  description: string | null;
  status: WishlistStatusEnum;
  approvalMessage: string | null;
  createdAt: string;
  updatedAt: string;
};

type ErrorResponse = {
  statusCode: number;
  error: string;
  message: string | string[];
};

describe('Upsert wishlist item (E2E)', () => {
  let app!: NestFastifyApplication;
  let dataSource!: DataSource;
  let jwtService!: JwtService;

  const createdUserIds: number[] = [];
  const createdTeamIds: number[] = [];
  const createdPurchaseIds: number[] = [];

  const createUser = async (): Promise<UserEntity> => {
    const suffix = randomUUID();
    const repository = dataSource.getRepository(UserEntity);
    const user = await repository.save(
      repository.create({
        name: faker.person.fullName(),
        slug: `user-${suffix}`,
        mail: `user-${suffix}@example.com`,
        password: 'hashed-password',
        resetNextLogin: false,
        pixKey: null,
      }),
    );

    createdUserIds.push(user.id);
    return user;
  };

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

  const createToken = (user: UserEntity): string =>
    jwtService.sign(
      {
        id: user.id,
        name: user.name,
        slug: user.slug,
        mail: user.mail,
      },
      { secret: process.env.JWT_SECRET },
    );

  const getInjectOptions = (
    teamSlug: string,
    payload: Record<string, unknown>,
    token?: string,
  ): InjectOptions => ({
    method: 'POST',
    url: `/api/finance/${teamSlug}/wishlist`,
    payload,
    ...(token ? { headers: { authorization: `Bearer ${token}` } } : {}),
  });

  const upsertWishlist = (
    teamSlug: string,
    payload: Record<string, unknown>,
    token?: string,
  ) => app.inject(getInjectOptions(teamSlug, payload, token));

  const getMessages = (body: ErrorResponse): string[] =>
    Array.isArray(body.message) ? body.message : [body.message];

  const expectBadRequest = (
    response: Awaited<ReturnType<typeof upsertWishlist>>,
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

  const cleanup = async (): Promise<void> => {
    const purchaseIds = createdPurchaseIds.splice(0);
    const teamIds = createdTeamIds.splice(0);
    const userIds = createdUserIds.splice(0);

    if (purchaseIds.length > 0) {
      await dataSource
        .getRepository(PurchaseEntity)
        .delete({ id: In(purchaseIds) });
    }

    if (teamIds.length > 0) {
      await dataSource.getRepository(TeamEntity).delete({ id: In(teamIds) });
    }

    if (userIds.length > 0) {
      await dataSource.getRepository(UserEntity).delete({ id: In(userIds) });
    }
  };

  beforeAll(async () => {
    app = await getFinanceApp();
    dataSource = app.get(DataSource);
    jwtService = new JwtService();
  });

  afterEach(async () => {
    await cleanup();
  });

  describe('class-validator validations', () => {
    it('Should return status code 400 when required parameters are missing', async () => {
      const user = await createUser();
      const response = await upsertWishlist('any-team', {}, createToken(user));
      const body = response.json<ErrorResponse>();

      expect(response.statusCode).toBe(400);
      const messages = getMessages(body);
      expect(messages.some((message) => message.includes('name'))).toBe(true);
    });

    it('Should return status code 400 when teamId is sent in the body', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { teamId: team.id, name: 'Monitor' },
        createToken(user),
      );

      expectBadRequest(response, 'property teamId should not exist');
    });

    it('Should return status code 400 when name parameter is blank', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: '   ' },
        createToken(user),
      );

      expectBadRequest(response, 'name should not be empty');
    });

    it('Should return status code 400 when name parameter is not a string', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 123 },
        createToken(user),
      );

      expectBadRequest(response, 'name must be a string');
    });

    it('Should return status code 400 when name exceeds 255 characters', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 'a'.repeat(256) },
        createToken(user),
      );

      expectBadRequest(
        response,
        'name must be shorter than or equal to 255 characters',
      );
    });

    it('Should return status code 400 when description is not a string', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor', description: 123 },
        createToken(user),
      );

      expectBadRequest(response, 'description must be a string');
    });

    it('Should return status code 400 when description exceeds 320 characters', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        {
          name: 'Monitor',
          description: 'a'.repeat(321),
        },
        createToken(user),
      );

      expectBadRequest(
        response,
        'description must be shorter than or equal to 320 characters',
      );
    });

    it('Should return status code 400 when unexpected parameter is sent', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor', estimatedPrice: 100 },
        createToken(user),
      );

      expectBadRequest(response, 'property estimatedPrice should not exist');
    });
  });

  describe('authorization and team membership', () => {
    it('Should return status code 401 when token is missing', async () => {
      const response = await upsertWishlist('any-team', { name: 'Monitor' });

      expect(response.statusCode).toBe(401);
    });

    it('Should return status code 403 when user is not a team member', async () => {
      const user = await createUser();
      const team = await createTeam();

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor' },
        createToken(user),
      );

      expect(response.statusCode).toBe(403);
      expect(
        await dataSource.getRepository(WishListEntity).countBy({
          teamId: team.id,
        }),
      ).toBe(0);
    });

    it('Should return status code 403 when team membership is inactive', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team, { deactivatedAt: new Date() });

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor' },
        createToken(user),
      );

      expect(response.statusCode).toBe(403);
      expect(
        await dataSource.getRepository(WishListEntity).countBy({
          teamId: team.id,
        }),
      ).toBe(0);
    });

    it('Should return status code 404 when team does not exist', async () => {
      const user = await createUser();

      const response = await upsertWishlist(
        `missing-team-${randomUUID()}`,
        { name: 'Monitor' },
        createToken(user),
      );

      expect(response.statusCode).toBe(404);
    });

    it('Should return status code 404 when team is deactivated', async () => {
      const user = await createUser();
      const team = await createTeam({ deactivatedAt: new Date() });
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor' },
        createToken(user),
      );

      expect(response.statusCode).toBe(404);
    });
  });

  describe('success cases', () => {
    it('Should return status code 201 when active member adds a wishlist item', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);
      const token = createToken(user);

      const response = await upsertWishlist(
        team.slug,
        {
          name: '  Monitor 24 polegadas  ',
          description: '  Monitor para auxiliar nos estudos  ',
        },
        token,
      );
      const body = response.json<WishlistResponse>();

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
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor' },
        createToken(user),
      );
      const body = response.json<WishlistResponse>();

      expect(response.statusCode).toBe(201);
      expect(body.description).toBeNull();
      expect(body.status).toBe(WishlistStatusEnum.IN_ANALYSIS);
    });

    it('Should allow multiple purchases for the same wishlist item', async () => {
      const user = await createUser();
      const team = await createTeam();
      await createMembership(user, team);

      const response = await upsertWishlist(
        team.slug,
        { name: 'Monitor' },
        createToken(user),
      );
      const body = response.json<WishlistResponse>();

      const purchaseRepository = dataSource.getRepository(PurchaseEntity);
      const createPurchase = async (suffix: string) => {
        const purchase = await purchaseRepository.save(
          purchaseRepository.create({
            teamId: team.id,
            wishlistId: body.id,
            slug: `purchase-${suffix}`,
            name: `Purchase ${suffix}`,
            description: null,
            productName: 'Monitor',
            unitaryPrice: '100.00',
            quantity: '1.000',
            discount: '0.00',
            shippingCost: '0.00',
          }),
        );

        createdPurchaseIds.push(purchase.id);
        return purchase;
      };

      const firstPurchase = await createPurchase(randomUUID());
      const secondPurchase = await createPurchase(randomUUID());

      expect(firstPurchase.wishlistId).toBe(body.id);
      expect(secondPurchase.wishlistId).toBe(body.id);

      const savedWishlist = await dataSource
        .getRepository(WishListEntity)
        .findOne({
          where: { id: body.id },
          relations: { purchases: true },
        });

      expect(
        savedWishlist!.purchases.map((purchase) => purchase.id).sort(),
      ).toEqual([firstPurchase.id, secondPurchase.id].sort());
    });
  });
});
