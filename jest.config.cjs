module.exports = {
  preset: "@react-native/jest-preset",
  testEnvironment: "node",
  testEnvironmentOptions: { customExportConditions: ["react-native"] },
  testMatch: ["<rootDir>/tests/*.native.test.jsx"],
  testTimeout: 15000,
  watchman: false,
  transform: {
    "^.+\\.[jt]sx?$": [
      "babel-jest",
      {
        babelrc: false,
        configFile: false,
        presets: [require.resolve("@react-native/babel-preset")],
      },
    ],
  },
  transformIgnorePatterns: ["node_modules/(?!react-native/|@react-native/|@rnbase-ui/)"],
}
