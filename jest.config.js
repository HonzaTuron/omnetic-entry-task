module.exports = {
  testEnvironment: 'jsdom',
  // Frontend tests only: the backend has its own test runner (Vitest), see backend/.
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/test/styleMock.js',
    '\\.(svg|png|jpg)$': '<rootDir>/src/test/fileMock.js',
  },
  transform: {'\\.(mjs|[jt]sx?)$': 'babel-jest'},
  // react-router and its dependencies ship ES modules only: let Babel compile it for Jest.
  transformIgnorePatterns: ['/node_modules/(?!(react-router|@remix-run|cookie-es)/)'],
};
