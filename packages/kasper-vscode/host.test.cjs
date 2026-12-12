const vscode = require("vscode");
const assert = require("node:assert/strict");
exports.run = async () => {
  const extension = vscode.extensions.getExtension("eugenioenko.kasper-vscode");
  await extension.activate();
  const doc = await vscode.workspace.openTextDocument({
    language: "kasper",
    content:
      '<template>{{qty.value}}<input @bind="qty.value" /></template>\n<script>export class Cart { qty = 3; }</script>',
  });
  const pos = new vscode.Position(0, 13);
  const defs = await vscode.commands.executeCommand(
    "vscode.executeDefinitionProvider",
    doc.uri,
    pos,
  );
  assert.equal(defs[0].range.start.line, 1);
  const items = await vscode.commands.executeCommand(
    "vscode.executeCompletionItemProvider",
    doc.uri,
    pos,
  );
  assert.ok(items.items.some((it) => it.label === "qty"));
  for (let i = 0; i < 40; i++) {
    if (
      vscode.languages
        .getDiagnostics(doc.uri)
        .some((d) => d.code.value === "W003")
    )
      return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.fail("Missing W003");
};
