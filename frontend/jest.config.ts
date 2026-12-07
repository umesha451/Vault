import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^~community/(.*)$": "<rootDir>/src/community/$1",
    "^~styles/(.*)$": "<rootDir>/src/styles/$1",
    "^~public/(.*)$": "<rootDir>/public/$1"
  },
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/"]
};

export default createJestConfig(config);
