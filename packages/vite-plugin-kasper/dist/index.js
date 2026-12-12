import { transformWithEsbuild } from "vite";
import { inspect, formatDiagnostic } from "./inspect.js";
function transformKasper(result) {
    const { template, script, style, imports, className } = result;
    const parts = [script];
    if (style) {
        parts.push(`
(function() {
  if (typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.setAttribute('data-kasper', '${className}');
  style.textContent = ${JSON.stringify(style)};
  document.head.appendChild(style);
  if (import.meta.hot) import.meta.hot.dispose(() => style.remove());
})();`);
    }
    parts.push(`${className}.template = ${JSON.stringify(template)};`);
    parts.push(`if (import.meta.env.DEV) ${className}.$source = ${JSON.stringify(result.origin)};`);
    if (imports.length > 0) {
        parts.push(`${className}.$imports = { ${imports.join(", ")} };`);
    }
    return parts.join("\n\n");
}
export default function kasper() {
    return {
        name: "vite-plugin-kasper",
        async transform(source, id) {
            if (!id.endsWith(".kasper"))
                return;
            const result = inspect(source, id);
            const issue = result.diagnostics[0];
            if (issue)
                this.error(formatDiagnostic(issue), { line: issue.line, column: issue.column - 1 });
            const code = transformKasper(result);
            return transformWithEsbuild(code, id.replace(".kasper", ".ts"), {
                loader: "ts",
            });
        },
    };
}
