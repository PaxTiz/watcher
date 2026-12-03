import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["eslint", "typescript", "unicorn", "import", "node", "promise", "vue"],
  categories: {},
  settings: {
    vitest: {
      typecheck: false,
    },
  },
  env: {
    builtin: true,
  },
  globals: {},
  ignorePatterns: [],
  overrides: [
    {
      files: ["apps/client/**"],
      jsPlugins: ["./apps/client/shared/utils/oxlint_import_alias.js"],
      rules: {
        "nuxt-imports/import-alias": "error",
      },
    },
  ],
});
