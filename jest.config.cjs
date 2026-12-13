module.exports = {
    testEnvironment: 'node',
    testMatch: ['<rootDir>/__tests__/**/*.test.js'],
    setupFilesAfterEnv: ['<rootDir>/__tests__/support/setup.js'],
    transform: {},
    clearMocks: true,
    restoreMocks: true,
    collectCoverageFrom: ['src/**/*.js'],
    coverageProvider: 'v8',
    coverageReporters: ['text', 'lcov', 'json-summary'],
};
