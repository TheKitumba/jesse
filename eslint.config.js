// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

const prettierConfig = require("eslint-config-prettier");

// Layer boundaries from docs/ARCHITECTURE.md, enforced so new code can't drift.
const UI_LAYER_MESSAGE = "Screens and components reach files through src/books (see docs/ARCHITECTURE.md).";
const ENGINE_LAYER_MESSAGE = "src/engine holds pure rules: no React, no stores, no files (see docs/ARCHITECTURE.md).";
const BOOKS_LAYER_MESSAGE = "src/books must not depend on UI, routes, stores or hooks (see docs/ARCHITECTURE.md).";

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ["dist/*"],
    },
    {
        files: ["src/app/**", "src/components/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [
                        { name: "fflate", message: UI_LAYER_MESSAGE },
                        { name: "expo-file-system", message: UI_LAYER_MESSAGE },
                    ],
                    patterns: [{ group: ["@/books/epub/*", "@/books/files"], message: UI_LAYER_MESSAGE }],
                },
            ],
        },
    },
    {
        files: ["src/engine/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [{ name: "react", message: ENGINE_LAYER_MESSAGE }],
                    patterns: [
                        {
                            group: ["@/app/*", "@/components/*", "@/stores/*", "@/hooks/*", "@/books/*", "@/lib/*"],
                            message: ENGINE_LAYER_MESSAGE,
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["src/books/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        { group: ["@/app/*", "@/components/*", "@/stores/*", "@/hooks/*"], message: BOOKS_LAYER_MESSAGE },
                    ],
                },
            ],
        },
    },
    {
        files: ["src/**"],
        rules: {
            // Use `logger` from src/lib/logger: it prints nothing in release builds.
            "no-console": "error",
        },
    },
    prettierConfig,
]);
