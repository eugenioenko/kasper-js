import ts from "typescript";
import { inspect } from "../../packages/vite-plugin-kasper/dist/inspect.js";

export function compile(files) {
  const modules = {};
  const diagnostics = [];
  const warnings = [];
  for (const [file, source] of Object.entries(files)) {
    const sfc = file.endsWith(".kasper");
    if (file.endsWith(".css")) {
      modules[file] = { style: source };
      continue;
    }
    const info = sfc && inspect(source, file);
    if (info) diagnostics.push(...info.diagnostics);
    if (info) warnings.push(...info.warnings);
    // Retain imports referenced exclusively from template expressions.
    const input = info
      ? info.script +
        "\n" +
        info.className +
        ".$imports = {" +
        info.imports.join(",") +
        "};"
      : source;
    const result = ts.transpileModule(input, {
      fileName: file + ".ts",
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    });
    for (const d of result.diagnostics ?? []) {
      const pos = d.file?.getLineAndCharacterOfPosition(d.start ?? 0);
      diagnostics.push({
        file,
        line: (pos?.line ?? 0) + 1,
        column: (pos?.character ?? 0) + 1,
        code: "TS" + d.code,
        message: ts.flattenDiagnosticMessageText(d.messageText, " "),
      });
    }
    modules[file] = {
      code: result.outputText,
      name: info?.className,
      template: info?.template,
      style: info?.style,
      scope: info?.scope,
      origin: info?.origin,
    };
  }
  return { modules, diagnostics, warnings };
}
