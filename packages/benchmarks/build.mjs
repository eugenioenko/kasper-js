import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const dir = fileURLToPath(new URL(".", import.meta.url));
const packages = { react: "react-dom", vue: "vue", svelte: "svelte", solid: "solid-js", kasper: null };
export const names = Object.keys(packages);

export async function bundle(name, kasperPath) {
  const pkg = packages[name];
  const manifest = pkg ? `node_modules/${pkg}/package.json` : "../../package.json";
  const { version } = JSON.parse(readFileSync(dir + manifest, "utf8"));
  const jsx = name === "react" || name === "solid";
  const output = await build({
    entryPoints: [dir + "table/" + name + (jsx ? ".jsx" : ".js")],
    bundle: true, minify: true, write: false, platform: "browser",
    format: "iife", globalName: "fixture", jsx: "automatic", legalComments: "none",
    conditions: ["production", "browser"],
    define: {
      "process.env.NODE_ENV": '"production"',
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
    plugins: [{
      name: "table-templates",
      setup(builder) {
        if (kasperPath) builder.onResolve({ filter: /\/dist\/kasper\.min\.js$/ }, () => ({ path: kasperPath }));
        builder.onLoad({ filter: /solid\.jsx$/ }, async ({ path }) => {
          const { transformFileAsync } = await import("@babel/core");
          const preset = (await import("babel-preset-solid")).default;
          const { code } = await transformFileAsync(path, { presets: [preset], babelrc: false, configFile: false });
          return { contents: code };
        });
        builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
          const { compile } = await import("svelte/compiler");
          const { js } = compile(readFileSync(path, "utf8"), { filename: path, dev: false });
          return { contents: js.code };
        });
      },
    }],
  });
  const script = output.outputFiles[0].text;
  return { version, script, gzipBytes: gzipSync(script).length };
}
