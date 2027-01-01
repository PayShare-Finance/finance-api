import { ValidationPipe, type Type } from '@nestjs/common';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import { AdministrativeApiModule } from '../../apps/administrative-api/src/administrative-api.module';
import { AuthApiModule } from '../../apps/auth-api/src/auth-api.module';
import { DocsApiModule } from '../../apps/docs-api/src/docs-api.module';
import { AppModule as FinanceApiModule } from '../../apps/finance-api/src/app.module';
import {
  applyExternalServiceMocks,
  createTestExternalServiceMocks,
  resetExternalServiceMocks,
  type ExternalServiceMocks,
} from './mocks/external-services.mock';

type CompileTestApplicationOptions = {
  globalPrefix?: string;
  configureBuilder?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
};

const appPromises = new Map<string, Promise<NestFastifyApplication>>();
const appInstances = new Set<NestFastifyApplication>();
const registeredMocks: ExternalServiceMocks[] = [];

const configureTestApplication = (
  app: NestFastifyApplication,
  globalPrefix?: string,
): void => {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  if (globalPrefix) {
    app.setGlobalPrefix(globalPrefix);
  }
};

export const compileTestApplication = async (
  moduleClass: Type<unknown>,
  options: CompileTestApplicationOptions = {},
): Promise<NestFastifyApplication> => {
  const testingModule = Test.createTestingModule({
    imports: [moduleClass],
  });
  const builder = options.configureBuilder
    ? options.configureBuilder(testingModule)
    : testingModule;

  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter({ logger: false }),
  );

  configureTestApplication(app, options.globalPrefix);

  await app.init();
  await app.getHttpAdapter().getInstance().ready();

  return app;
};

const getOrCreateApp = (
  key: string,
  factory: () => Promise<NestFastifyApplication>,
): Promise<NestFastifyApplication> => {
  const existingApp = appPromises.get(key);

  if (existingApp) return existingApp;

  const appPromise = factory()
    .then((app) => {
      appInstances.add(app);
      return app;
    })
    .catch((error: unknown) => {
      appPromises.delete(key);
      throw error;
    });

  appPromises.set(key, appPromise);

  return appPromise;
};

export const getAuthApp = (): Promise<NestFastifyApplication> =>
  getOrCreateApp('auth', () => {
    const mocks = createTestExternalServiceMocks();
    registeredMocks.push(mocks);

    return compileTestApplication(AuthApiModule, {
      globalPrefix: '/api/auth',
      configureBuilder: (builder) => applyExternalServiceMocks(builder, mocks),
    });
  });

export const getAdministrativeApp = (): Promise<NestFastifyApplication> =>
  getOrCreateApp('administrative', () =>
    compileTestApplication(AdministrativeApiModule, {
      globalPrefix: '/api/admin',
    }),
  );

export const getFinanceApp = (): Promise<NestFastifyApplication> =>
  getOrCreateApp('finance', () =>
    compileTestApplication(FinanceApiModule, {
      globalPrefix: '/api/finance',
    }),
  );

export const getDocsApp = (): Promise<NestFastifyApplication> =>
  getOrCreateApp('docs', () => compileTestApplication(DocsApiModule));

export const resetTestMocks = (): void => {
  for (const mocks of registeredMocks) {
    resetExternalServiceMocks(mocks);
  }
};

export const closeTestApps = async (): Promise<void> => {
  const pendingApps = [...appPromises.values()];
  appPromises.clear();

  const settledApps = await Promise.allSettled(pendingApps);
  const appsToClose = new Set<NestFastifyApplication>(appInstances);

  for (const result of settledApps) {
    if (result.status === 'fulfilled') {
      appsToClose.add(result.value);
    }
  }

  appInstances.clear();
  registeredMocks.length = 0;

  for (const app of appsToClose) {
    await app.close();
  }
};
