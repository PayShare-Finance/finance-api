import 'reflect-metadata';
import { afterAll, afterEach } from 'vitest';
import { closeTestApps, resetTestMocks } from './compile-apps';

afterEach(() => {
  resetTestMocks();
});

afterAll(async () => {
  await closeTestApps();
});
