import solidV2 from "eslint-plugin-solid/configs/v2";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  // Lazy so lint/fmt/check don't load the plugin packages.
  plugins: lazyPlugins(async () => {
    const [{ default: solid }, { fileRoutes }, { default: tailwindcss }] = await Promise.all([
      import("@solidjs/vite-plugin"),
      import("filesystem-routing/vite"),
      import("@tailwindcss/vite"),
    ]);
    return [
      // `ssr: true` for streaming SSR — see README "Rendering modes".
      solid({ start: true, extensions: [".jsx", ".tsx"], diagnostics: true }),
      fileRoutes({ types: true }),
      tailwindcss(),
    ];
  }),
  server: { port: 3000 },
  // Vite DevTools: `vp run dev:devtools`, then open /__devtools/.
  devtools: process.env.DEVTOOLS ? { apply: "serve" } : false,
  build: { target: "esnext", assetsInlineLimit: 0 },

  test: {
    environment: "jsdom",
    globals: false,
    setupFiles: ["./vitest-setup.ts"],
    isolate: false,
  },

  fmt: {
    ignorePatterns: ["dist/**", "file-routes.d.ts", "**/*.gen.*"],
  },

  lint: {
    ignorePatterns: ["dist/**", "**/*.gen.*"],
    jsPlugins: ["eslint-plugin-solid", { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    settings: solidV2.settings,
    rules: {
      ...solidV2.rules,
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        // False positive on testing-library's `const { getByRole } = render(...)`.
        files: ["**/*.test.tsx", "**/*.test.ts"],
        rules: { "typescript/unbound-method": "off" },
      },
    ],
  },

  staged: {
    "*": "vp check --fix",
  },
});
