import swc from 'unplugin-swc';
import { loadEnv } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      tsconfigPaths(),
      swc.vite({
        module: {
          type: 'es6',
        },
        jsc: {
          target: 'es2022',
          parser: {
            syntax: 'typescript',
            decorators: true,
          },
          transform: {
            legacyDecorator: true,
            decoratorMetadata: true,
          },
        },
      }),
    ],

    test: {
      globals: true,
      environment: 'node',
      env,

      include: [
        'apps/**/*.spec.ts',
        'libs/**/*.spec.ts',
        'tests/**/*.spec.ts',
        'apps/**/*.e2e-spec.ts',
        'libs/**/*.e2e-spec.ts',
        'tests/**/*.e2e-spec.ts',
      ],
      exclude: ['**/node_modules/**', '**/dist/**'],

      setupFiles: ['./tests/setup/e2e.ts'],
      fileParallelism: false,
      testTimeout: 30000,
      hookTimeout: 60000,

      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        include: ['apps/**/src/**/*.ts', 'libs/**/src/**/*.ts'],
        exclude: [
          '**/*.module.ts',
          '**/main.ts',
          '**/*.spec.ts',
          '**/*.e2e-spec.ts',
        ],
      },
    },
  };
});
