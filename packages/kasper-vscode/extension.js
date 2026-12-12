import * as vscode from "vscode";
import ts from "typescript";
import { inspect } from "../vite-plugin-kasper/dist/inspect.js";

const directives = [
  "if",
  "elseif",
  "else",
  "each",
  "key",
  "ref",
  "slot",
  "name",
  "path",
  "component",
  "let",
  "bind",
  "class",
  "style",
  "value",
  "checked",
  "disabled",
  "on:click",
  "on:input",
  "on:keydown.enter",
  "on:submit.prevent",
];
function model(document) {
  const text = document.getText();
  const start = text.indexOf("<script>") + 8;
  const script = text.slice(start, text.indexOf("</script>", start));
  const ast = ts.createSourceFile(
    "script.ts",
    script,
    ts.ScriptTarget.Latest,
    true,
  );
  const positions = new Map();
  function record(id) {
    if (id)
      positions.set(id.text, document.positionAt(start + id.getStart(ast)));
  }
  for (const node of ast.statements) {
    if (ts.isClassDeclaration(node)) {
      for (const member of node.members)
        if (member.name && ts.isIdentifier(member.name)) record(member.name);
    }
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      record(clause?.name);
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings))
        for (const item of bindings.elements) record(item.name);
      else record(bindings?.name);
    }
  }
  return positions;
}

export function activate(context) {
  const { languages, workspace } = vscode;
  const collection = languages.createDiagnosticCollection("kasper");
  const timers = new Map();
  function clear(doc) {
    clearTimeout(timers.get(doc));
    timers.delete(doc);
  }
  function check(doc) {
    if (doc.languageId !== "kasper") return;
    clear(doc);
    timers.set(
      doc,
      setTimeout(() => {
        clear(doc);
        if (doc.isClosed) return;
        const result = inspect(doc.getText(), doc.fileName, true);
        collection.set(
          doc.uri,
          [...result.diagnostics, ...result.warnings].map((d) => {
            const start = doc.validatePosition(
              new vscode.Position(d.line - 1, Math.max(0, d.column - 1)),
            );
            const range =
              doc.getWordRangeAtPosition(start) ??
              new vscode.Range(start, start.translate(0, 1));
            const severity = d.code.startsWith("W")
              ? vscode.DiagnosticSeverity.Warning
              : vscode.DiagnosticSeverity.Error;
            const issue = new vscode.Diagnostic(
              range,
              d.message + "\n" + d.hint,
              severity,
            );
            issue.source = "Kasper";
            issue.code = {
              value: d.code,
              target: vscode.Uri.parse(
                "https://kasperjs.top/reference/error-lab/#" + d.code,
              ),
            };
            return issue;
          }),
        );
      }, 180),
    );
  }
  context.subscriptions.push(
    collection,
    workspace.onDidOpenTextDocument(check),
    workspace.onDidChangeTextDocument((event) => check(event.document)),
    workspace.onDidCloseTextDocument((doc) => {
      clear(doc);
      collection.delete(doc.uri);
    }),
    {
      dispose() {
        for (const doc of timers.keys()) clear(doc);
      },
    },
    languages.registerCompletionItemProvider(
      "kasper",
      {
        provideCompletionItems(doc, pos) {
          const before = doc.lineAt(pos).text.slice(0, pos.character);
          if (/@[\w-]*$/.test(before))
            return directives.map(
              (d) =>
                new vscode.CompletionItem(d, vscode.CompletionItemKind.Keyword),
            );
          if (/@on:[\w-]*$/.test(before))
            return directives
              .filter((d) => d.startsWith("on:"))
              .map((d) => new vscode.CompletionItem(d.slice(3)));
          if (before.endsWith("."))
            return ["value", "peek()", "refetch()", "cancel()"].map(
              (key) => new vscode.CompletionItem(key),
            );
          return Array.from(
            model(doc).keys(),
            (key) =>
              new vscode.CompletionItem(key, vscode.CompletionItemKind.Field),
          );
        },
      },
      "@",
      ":",
      ".",
      "{",
    ),
    languages.registerDefinitionProvider("kasper", {
      provideDefinition(doc, pos) {
        const range = doc.getWordRangeAtPosition(pos);
        if (!range) return;
        const definition = model(doc).get(doc.getText(range));
        if (definition) return new vscode.Location(doc.uri, definition);
      },
    }),
  );
  workspace.textDocuments.forEach(check);
}
