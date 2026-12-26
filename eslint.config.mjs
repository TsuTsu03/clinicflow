import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  { ignores: [".next/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: { "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }] },
  },
  {
    // The domain runs anywhere: no React, no browser UI, no reaching up into the app.
    files: ["src/domain/**"],
    rules: { "no-restricted-imports": ["error", { patterns: ["react*", "next*", "@/*"] }] },
  },
  {
    // Screens read through the access-filtered view, never from the state or the store.
    files: ["src/components/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "@/domain/directory", importNames: ["PRESCRIPTIONS", "READINGS"], message: "Use useClinic() so the access policy applies." }],
          patterns: [{ group: ["@/domain/clinic", "@/store/store", "@/store/storage"], message: "Use useClinic() so the access policy applies." }],
        },
      ],
    },
  },
];

export default config;
