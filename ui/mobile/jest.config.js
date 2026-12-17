module.exports = {
    preset: '@react-native/jest-preset',
    testMatch: ['<rootDir>/__tests__/**/*.test.tsx'],
    transform: require('../../scripts/testing/jest.native.config.cjs').transform,
    moduleNameMapper: {
        '^@ui$': '<rootDir>/../common/src',
        '^@tinker-chest$': '<rootDir>/../../tinker-chest/src',
    },
};
