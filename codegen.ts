import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "./schema.graphql",
  documents: [
    "app/**/*.{ts,tsx}",
    "!app/shared/api/graphql/generated/**/*",
  ],
  generates: {
    "./app/shared/api/graphql/generated/": {
      preset: "client",
      config: {
        useTypeImports: true,
      },
    },
  },
  ignoreNoDocuments: true,
};

export default config;
