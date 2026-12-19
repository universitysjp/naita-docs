import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  extends: [core, vitest, antiSlop],
  ignorePatterns: core.ignorePatterns,
  overrides: [
    {
      // The native Bun runner supplies the test imports in these suites.
      files: [
        "tests/unit/**/*.{ts,mts}",
        "tests/integration/**/*.{ts,mts}",
        "tests/tui/**/*.{ts,mts}",
      ],
      rules: {
        "vitest/prefer-importing-vitest-globals": "off",
      },
    },
  ],
});
