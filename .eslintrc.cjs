/** Root lint config shared by packages */
module.exports = {
  root: true,
  ignorePatterns: ["node_modules", "dist", "build"],
  plugins: ["import"],
  extends: ["eslint:recommended", "plugin:import/recommended", "plugin:prettier/recommended"],
  overrides: [
    {
      files: ["**/*.ts", "**/*.tsx"],
      parser: "@typescript-eslint/parser",
      plugins: ["@typescript-eslint"],
      extends: [
        "plugin:@typescript-eslint/recommended",
        "plugin:import/typescript",
        "plugin:prettier/recommended"
      ],
      rules: {
        "import/no-unresolved": "off"
      }
    }
  ]
};
