import next from "eslint-config-next/core-web-vitals";
import { plugin as shadcn } from "@shadcn/lint";
import tsParser from "@typescript-eslint/parser";

const designSystem = {
  settings: {
    shadcn: {
      themeImports: ["styles/globals.css"],
      ui: "components/ui",
      mergeFunctions: ["cn"],
      variantFunctions: ["cva"]
    }
  },
  languageOptions: {
    parser: tsParser,
    parserOptions: { ecmaFeatures: { jsx: true } }
  },
  plugins: { shadcn }
};

const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      "studio/**",
      "scripts/**",
      ".claude/**"
    ]
  },
  ...next,

  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "containers/**/*.{ts,tsx}"
    ],
    ...designSystem,
    rules: {
      "shadcn/no-raw-colors": "error",
      "shadcn/no-arbitrary-values": "error",
      "shadcn/no-inline-styles": "error",
      "shadcn/no-unknown-classes": ["error", { allow: ["not-prose", "ph-no-capture"] }],
      "shadcn/require-static-classes": "error",
      "shadcn/no-restyle": ["error", { allow: ["layout"] }]
    }
  },

  {
    files: [
      "app/**/opengraph-image.tsx",
      "app/**/twitter-image.tsx",
      "app/**/icon.tsx",
      "app/**/apple-icon.tsx"
    ],
    rules: { "shadcn/no-inline-styles": "off" }
  },

  {
    files: ["components/brand/**/*.{ts,tsx}"],
    rules: { "shadcn/no-raw-colors": "off" }
  },

  {
    files: ["components/ui/**/*.{ts,tsx}"],
    rules: {
      "shadcn/no-restyle": "off",
      "shadcn/no-arbitrary-values": "off",
      "shadcn/no-unknown-classes": ["error", { allow: ["not-prose", "toaster"] }]
    }
  }
];

export default config;
