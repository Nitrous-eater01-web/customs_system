// ESLint configuration for Command Center project (ESLint v9+)
import js from "@eslint/js";

export default [
  {
    files: ["**/*.js", "**/*.jsx"],
    ignores: [
      "node_modules/**",
      "**/venv/**",
      "**/site-packages/**",
      "**/dist/**",
      "**/build/**",
      "**/static/**",
      "**/ops-service/venv/**",
    ],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        document: true,
        window: true,
        fetch: true,
        alert: true,
        setTimeout: true,
        clearTimeout: true,
        localStorage: true,
        FormData: true,
        confirm: true,
        console: true,
        module: true,
        define: true,
        self: true,
        requestAnimationFrame: true,
        cancelAnimationFrame: true,
      },
    },
    plugins: {},
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": "error",
      "no-console": "warn",
      eqeqeq: "error",
      semi: ["error", "always"],
      quotes: ["error", "double"],
    },
  },
];
