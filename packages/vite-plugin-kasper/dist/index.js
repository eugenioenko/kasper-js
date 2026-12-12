import { readFileSync } from "node:fs";
import { transformWithEsbuild } from "vite";
import { inspect, formatDiagnostic } from "./inspect.js";
function transformKasper(result, hotId) {
    const { template, script, style, imports, className } = result;
    const { exportOffset } = result;
    const parts = [hotId ? script.slice(0, exportOffset) + "      " + script.slice(exportOffset + 6) : script];
    if (style && !hotId) {
        parts.push(`
;(function() {
  if (typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.setAttribute('data-kasper', '${className}');
  style.textContent = ${JSON.stringify(style)};
  document.head.appendChild(style);
})();`);
    }
    parts.push(`${className}.template = ${JSON.stringify(template)};`);
    parts.push(`${className}.$scope = ${JSON.stringify(result.scope)};`);
    parts.push(`if (import.meta.env.DEV) ${className}.$source = ${JSON.stringify(result.origin)};`);
    if (imports.length > 0) {
        parts.push(`${className}.$imports = { ${imports.join(", ")} };`);
    }
    if (hotId) {
        const id = JSON.stringify(hotId);
        parts.push(`
import * as __kasperCore from 'kasper-js';
import { register as __register, prune as __prune } from 'virtual:kasper-hot';
const __live = __register(__kasperCore, ${id}, ${className}, ${JSON.stringify(script.trim())}, ${JSON.stringify(style)});
export { __live as ${className} };
if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.prune(() => __prune(${id}));
}`);
    }
    return parts.join("\n\n");
}
export default function kasper(options = {}) {
    let hot = false;
    let development = false;
    return {
        name: "vite-plugin-kasper",
        configResolved(config) {
            development = config.command === "serve";
            hot = config.command === "serve" && config.server.hmr !== false && options.hmr !== false;
        },
        resolveId(id) {
            if (id === "virtual:kasper-hot")
                return "\0kasper-hot";
        },
        load(id) {
            if (id === "\0kasper-hot")
                return readFileSync(new URL("../hot.js", import.meta.url), "utf8");
        },
        async transform(source, id, context) {
            if (!id.endsWith(".kasper"))
                return;
            const result = inspect(source, id);
            if (development)
                for (const warning of result.warnings)
                    this.warn(formatDiagnostic(warning));
            const issue = result.diagnostics[0];
            if (issue)
                this.error(formatDiagnostic(issue), { line: issue.line, column: issue.column - 1 });
            const code = transformKasper(result, hot && !context?.ssr ? id : undefined);
            return transformWithEsbuild(code, id.replace(".kasper", ".ts"), {
                loader: "ts",
            });
        },
    };
}
