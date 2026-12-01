import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
    // Vendored FFmpeg WASM bundles — not our code
    "public/ffmpeg/**",
    // Build/utility scripts are Node scripts, not app code
    "scripts/**",
    // Git worktrees managed by Claude Code
    ".claude/**",
  ]),
  {
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "error",
      "react-hooks/exhaustive-deps": "error",
      // Excuse comments let unfinished code pass review: finish it, or open an issue and link it instead
      "no-warning-comments": ["error", {
        location: "anywhere",
        terms: [
          "todo", "fixme", "xxx", "for now", "temporary", "temporarily", "placeholder", "stopgap",
          "quick fix", "quick hack", "hack", "hacky", "kludge", "band-aid", "good enough",
          "not implemented", "not yet implemented",
        ],
      }],
    },
  },
]);

export default eslintConfig;
