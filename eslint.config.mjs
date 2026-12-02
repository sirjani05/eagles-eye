import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [".next/**", ".output/**", ".kilo/**", "src/routeTree.gen.ts", "node_modules/**"],
  },
  ...tseslint.configs.recommended,
);
