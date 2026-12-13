module.exports = {
  preset: "ts-jest",

  testEnvironment: "node",

  roots: ["<rootDir>/tests"],

  testMatch: ["**/*.test.ts"],

  testTimeout: 120000,

  setupFiles: ["<rootDir>/tests/setup.ts"],

  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "tsconfig.test.json",
      },
    ],
  },

  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/server.ts",
    "!src/config/**",
  ],

  coverageReporters: [
  "text",
  "html",
  "lcov",
  "json-summary",
],

  coverageDirectory: "coverage",

  clearMocks: true,
};