module.exports = {
  testEnvironment: 'jsdom',
  // Frontend tests only: the backend has its own test runner (Vitest), see backend/.
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
};
