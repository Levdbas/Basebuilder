module.exports = {
    testEnvironment: 'node',
    testMatch: ['<rootDir>/tests/**/*.test.js'],
    setupFilesAfterEnv: ['<rootDir>/tests/support/setup.js'],
    transform: {},
    clearMocks: true,
    restoreMocks: true,
    collectCoverageFrom: ['src/**/*.js'],
    coverageProvider: 'v8',
    coverageReporters: ['text', 'lcov', 'json-summary'],
};
