import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@coe/ui/(.*)$': '<rootDir>/../../packages/ui/components/$1',
    '^@coe/utils/(.*)$': '<rootDir>/../../packages/utils/$1',
    '^@coe/config/(.*)$': '<rootDir>/../../packages/config/$1',
  },
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: 'tsconfig.json' }],
  },
};

export default config;