import type { Config } from "jest";
import nextJest from "next/jest";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    "^@coe/ui$": "<rootDir>/../../packages/ui/components/index.ts",
    "^@coe/utils$": "<rootDir>/../../packages/utils/index.ts",
    "^@coe/config$": "<rootDir>/../../packages/config/constants/index.ts",
    "^@coe/config/(.*)$": "<rootDir>/../../packages/config/$1",
  },
  modulePathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/dist/"],
};

export default createJestConfig(config);