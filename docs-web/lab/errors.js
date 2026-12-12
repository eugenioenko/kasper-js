// [symptom, repair, failing source, working source, source context]
export const failures = {
  "K001-1": [
    "Root element missing",
    "Mount after the element exists and check the selector.",
    "root: '#missing'",
    "root: '#app'",
    "main",
  ],
  "K001-2": [
    "Entry component missing",
    "Match the entry to the registry key.",
    "entry: 'missing',",
    "entry: 'kasper-app',",
    "entry",
  ],
  "K002-1": [
    "Unterminated comment",
    "Close the block before the expression ends.",
    "1 /* note",
    "1 /* note */",
  ],
  "K002-2": [
    "Unterminated string",
    "Close the string with a matching quote.",
    "'hello",
    "'hello'",
  ],
  "K002-3": [
    "Unexpected character",
    "Replace the unsupported symbol with an operator.",
    "2 § 3",
    "2 + 3",
  ],
  "K003-1": [
    "Unexpected end of file",
    "Close the HTML comment.",
    "<!-- text",
    "<!-- text --><p>OK</p>",
    "html",
  ],
  "K003-2": [
    "Unexpected closing tag",
    "Restore the missing opening element.",
    "</p>",
    "<p>OK</p>",
    "html",
  ],
  "K003-3": [
    "Expected tag name",
    "Supply an element name.",
    "<>",
    "<p>OK</p>",
    "html",
  ],
  "K003-4": [
    "Expected closing bracket",
    "Finish the opening tag.",
    "<br",
    "<br />",
    "html",
  ],
  "K003-5": [
    "Expected closing tag",
    "Match the opening and closing names.",
    "<p>Hi</b>",
    "<p>Hi</p>",
    "html",
  ],
  "K003-6": [
    "Blank attribute",
    "Give the attribute a name.",
    '<p ="Greeting">Hi</p>',
    '<p title="Greeting">Hi</p>',
    "html",
  ],
  "K003-7": [
    "Misplaced conditional",
    "Put the alternative directly after its condition.",
    "<p @else>Empty</p>",
    '<p @if="false">Full</p><p @else>Empty</p>',
    "html",
  ],
  "K003-8": [
    "Duplicate conditional (legacy)",
    "Keep one condition per element. Current builds report K003-9.",
    '<p @if="true" @else>Hi</p>',
    '<p @if="true">Hi</p>',
    "html",
  ],
  "K003-9": [
    "Multiple structural directives",
    "Move the condition to a wrapping void element.",
    '<p @if="true" @each="x of [1]">{{x}}</p>',
    '<void @if="true"><p @each="x of [1]">{{x}}</p></void>',
    "html",
  ],
  "K004-1": ["Unexpected token", "Balance parentheses.", "(1 + 2", "(1 + 2)"],
  "K004-2": [
    "Invalid assignment",
    "Assign to a writable field.",
    "1 = 2",
    "total = 2",
  ],
  "K004-3": ["Missing expression", "Add the right operand.", "1 +", "1 + 2"],
  "K004-4": [
    "Invalid dictionary key",
    "Quote compound keys.",
    "({ +: 2 }).x",
    "({ 'x': 2 }).x",
  ],
  "K005-1": [
    "Invalid postfix target",
    "Increment a variable instead of a literal.",
    "1++",
    "total++",
  ],
  "K005-2": [
    "Unknown binary operator",
    "Check the operator token when building custom syntax trees. Standard templates cannot generate this internal node.",
    "tree.operator.type = -1;",
    "// Keep the parsed + token.",
    "binary",
  ],
  "K005-3": [
    "Invalid prefix target",
    "Apply the operator to a writable field.",
    "++1",
    "++total",
  ],
  "K005-4": [
    "Unknown unary operator",
    "Keep the parser token intact when transforming a unary node.",
    "tree.operator.type = -1;",
    "// Keep the parsed ! token.",
    "unary",
  ],
  "K005-5": [
    "Not a function",
    "Check the spelling and pass the right method.",
    "totaal()",
    "getTotal()",
  ],
  "K005-6": [
    "Not a class",
    "Use a constructor with new.",
    "new total()",
    "new Date()",
  ],
  "K006-1": [
    "Circular computed signal",
    "Avoid writing to a source signal while deriving its value.",
    "result = this.computed(() => ++this.count.value);",
    "result = this.computed(() => this.count.value + 1);",
    "field",
  ],
  "K007-1": [
    "Runtime binding error",
    "Pass a writable signal directly to @bind.",
    '<input @bind="count.value" />',
    '<input @bind="count" />',
    "html",
  ],
  "K007-2": [
    "Missing required attribute",
    "Supply a path and a component for every route.",
    '<router><route @path="/" /></router>',
    '<router><route @path="/" @component="Home" /></router>',
    "html",
  ],
  SFC001: [
    "Unclosed block",
    "Close the script block.",
    "",
    "</script>",
    "script",
  ],
  SFC002: [
    "Missing named export",
    "Export a named class.",
    "class Demo",
    "export class Demo",
    "class",
  ],
  SFC003: [
    "Multiple component exports",
    "Export only the component from this file.",
    "export class Extra {}",
    "class Extra {}",
    "extra",
  ],
  SFC004: [
    "Component parser fallback",
    "If a parser exception has no code, reduce the expression to isolate it. This malformed example has a more specific K004 code.",
    "2 *",
    "2 * 3",
  ],
  SFC005: [
    "Unreadable file",
    "Check the path and permissions in the terminal. The preview illustrates the corresponding module path mistake.",
    "./Missing.kasper",
    "./App.kasper",
    "main",
  ],
  W001: [
    "Unknown name",
    "Declare a field or check for a typo.",
    "totall",
    "total",
  ],
  W002: [
    "Unused import",
    "Remove the unused binding.",
    "Component, signal, batch",
    "Component, signal",
    "class",
  ],
  W003: [
    "Conflicting binding",
    "Use a single source of truth.",
    '<input @bind="count" @value="total" />',
    '<input @bind="count" />',
    "html",
  ],
};

export function reproduction(code, fixed, demo) {
  const [title, , bad, good, kind] = failures[code];
  const source = fixed ? good : bad;
  const content =
    kind === "html"
      ? source
      : !kind
        ? "<p>{{" + source + "}}</p>"
        : "<p>Ready</p>";
  const project = demo(
    code + " · " + title,
    "Errors",
    "",
    content,
    "count = signal(0);\n  total = 1;\n  getTotal() { return this.total; }\n  " +
      (kind === "field" ? source : ""),
  );
  const files = project.files;
  if (code === "K007-2")
    files["App.kasper"] = files["App.kasper"]
      .replace(
        "export class Demo",
        "class Home extends Component { static template = '<p>Home</p>'; }\nexport class Demo",
      )
      .replace("count =", "Home = Home;\n  count =");
  if (kind === "main")
    files["main.ts"] = files["main.ts"].replace(good, source);
  if (kind === "entry")
    files["main.ts"] = files["main.ts"].replace("root:", source + " root:");
  if (["class", "script"].includes(kind))
    files["App.kasper"] = files["App.kasper"].replace(good, source);
  if (kind === "extra")
    files["App.kasper"] = files["App.kasper"].replace(
      "</script>",
      source + "\n</script>",
    );
  if (kind === "binary" || kind === "unary")
    files["main.ts"] += `
import { ExpressionParser, Scanner, Interpreter } from "kasper-js";
const expression = "${kind === "unary" ? "!true" : "1+2"}";
const [tree] = new ExpressionParser().parse(new Scanner().scan(expression),expression);
${source}
console.log(new Interpreter().evaluate(tree));`;
  if (["binary", "unary", "main", "entry"].includes(kind))
    project.files = {
      "main.ts": files["main.ts"],
      "App.kasper": files["App.kasper"],
    };
  return project;
}
