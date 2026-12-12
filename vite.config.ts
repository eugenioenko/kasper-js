import { minify } from "terser";
import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  const isProd = mode === "production";

  return {
    // Keep native ES2020 optional chaining in both browser builds.
    esbuild: { supported: { "optional-chain": true } },
    // Vite skips Terser for ES libraries. Minify the final production chunk.
    plugins: isProd ? [{
      name: "kasper-production",
      async generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (chunk.type !== "chunk") continue;
          chunk.code = (await minify(chunk.code, {
            module: true,
            ecma: 2020,
            compress: { passes: 2 },
            format: { quote_style: 1 }, // Single quotes around HTML and diagnostics.
          })).code!;
        }
      },
    }] : [],
    build: {
      lib: {
        entry: resolve(__dirname, "src/index.ts"),
        formats: ["es"],
        fileName: () => isProd ? "kasper.min.js" : "kasper.js",
      },
      outDir: "dist",
      sourcemap: isProd ? false : "inline",
      minify: false,
      emptyOutDir: false,
    },
    resolve: {
      alias: {
        "@kasper": resolve(__dirname, "src"),
      },
    },
    test: {
      environment: "happy-dom",
      globals: true,
      include: ["spec/**/*.spec.ts"],
    },
  };
});
