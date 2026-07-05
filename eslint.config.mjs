import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Server Actions bound with extra leading args (e.g.
      // `deleteXAction.bind(null, id)`) often don't need the trailing
      // (prevState, formData) params `useActionState` requires them to
      // accept — prefixing with `_` is the standard way to mark that.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // CONTRIBUTING.md's tenant-isolation rule: only repository files may
    // touch the database directly, so every query goes through the
    // `findFirst`/`updateMany`/`deleteMany`-scoped-by-companyId convention.
    // actions.ts, service.ts, components, and route handlers must go
    // through a repository instead of importing `@/server/db`.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/server/db",
              message:
                "Only src/modules/*/repository.ts may import the database client directly. Add or extend a repository function instead.",
            },
          ],
        },
      ],
    },
  },
  {
    // Exceptions: repository files (the intended chokepoint), db.ts itself,
    // auth.ts (needs the Prisma adapter for NextAuth), and test files (which
    // create/tear down fixtures directly, same as the existing
    // *.repository.test.ts convention).
    files: [
      "src/modules/*/repository.ts",
      "src/server/db.ts",
      "src/server/auth.ts",
      "**/*.test.ts",
    ],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
