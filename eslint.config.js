// @ts-check
import eslint from "@eslint/js";
import prettier from "eslint-config-prettier";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist/**", "coverage/**", "node_modules/**", "demo/dist/**"],
  },
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.json", "./tsconfig.node.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // SPEC section 8: no `any` unless justified in a comment (use an eslint-disable with a reason).
      "@typescript-eslint/no-explicit-any": "error",
      // SPEC section 8: never use innerHTML with data-derived content.
      "no-restricted-properties": [
        "error",
        {
          property: "innerHTML",
          message: "Use textContent and setAttribute instead (SPEC section 8).",
        },
        {
          property: "outerHTML",
          message: "Use textContent and setAttribute instead (SPEC section 8).",
        },
      ],
    },
  },
  {
    files: ["**/*.js"],
    ...tseslint.configs.disableTypeChecked,
  },
  prettier,
);
