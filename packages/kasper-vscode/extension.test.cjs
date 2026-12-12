const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const pkg = require("./package.json");

test("registers embedded languages and unique snippets", () => {
  const grammar = require(pkg.contributes.grammars[0].path);
  assert.match(JSON.stringify(grammar), /bind/);
  const prefixes = Object.values(require("./snippets.json")).map(
    (s) => s.prefix,
  );
  assert.equal(prefixes.length, new Set(prefixes).size);
});
test("bundled extension validates unsaved documents without loading the workspace", async () => {
  const providers = {};
  const kasper = {
    languages: {
      registerDefinitionProvider: (_, p) => (providers.go = p),
      registerCompletionItemProvider: (_, p) => (providers.complete = p),
      createDiagnosticCollection: () => ({
        set: (_, d) => (providers.diagnostics = d),
      }),
    },
    workspace: {
      textDocuments: [],
      onDidChangeTextDocument: (f) => (providers.onChange = f),
      onDidOpenTextDocument: () => {},
      onDidCloseTextDocument: () => {},
    },
    Position: class {
      translate() {
        return this;
      }
    },
    Range: class {},
    Diagnostic: class {},
    DiagnosticSeverity: { Error: 0, Warning: 1 },
    Uri: { parse: (s) => s },
    CompletionItem: class {
      constructor(label) {
        this.label = label;
      }
    },
    CompletionItemKind: { Keyword: 1 },
    Location: class {
      constructor(uri, pos) {
        this.pos = pos;
      }
    },
  };
  const target = path.resolve(__dirname, pkg.main);
  const plugin = { exports: {} };
  vm.runInThisContext(
    require("node:module").wrap(fs.readFileSync(target, "utf8")),
  )(
    plugin.exports,
    (id) => (id === "vscode" ? kasper : require(id)),
    plugin,
    target,
    path.dirname(target),
  );
  plugin.exports.activate({ subscriptions: [] });
  const text =
    '<!-- <script>example</script> --><template><input @bind="name.value" /></template>\n<script>export class Form { name = 1; }</script>';
  const document = {
    languageId: "kasper",
    fileName: "Form.kasper",
    getText: (range) => (range ? "name" : text),
    validatePosition: (p) => p,
    positionAt: (p) => p,
    lineAt: () => ({ text: "@" }),
    getWordRangeAtPosition: () => ({}),
  };
  providers.onChange({ document });
  await new Promise((resolve) => setTimeout(resolve, 250));
  assert.equal(providers.diagnostics[0].code.value, "W003");
  assert.equal(
    providers.go.provideDefinition(document, {}).pos,
    text.lastIndexOf("name"),
  );
  assert.ok(
    providers.complete
      .provideCompletionItems(document, { character: 1 })
      .some((item) => item.label === "bind"),
  );
});
