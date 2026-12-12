const fs = require("node:fs");

const NodeAST = {
  Element: [
    "name: string",
    "attributes: KNode[]",
    "children: KNode[]",
    "self: boolean",
  ],
  Attribute: ["name: string", "value: string"],
  Text: ["value: string"],
  Comment: ["value: string"],
  Doctype: ["value: string"],
};

const ExpressionAST = {
  ArrowFunction: ["params: Token[]", "body: Expr"],
  Assign: ["name: Token", "value: Expr"],
  Binary: ["left: Expr", "operator: Token", "right: Expr"],
  Call: ["callee: Expr", "paren: Token", "args: Expr[]"],
  Debug: ["value: Expr"],
  Dictionary: ["properties: Expr[]"],
  Each: ["name: Token", "key: Token", "iterable: Expr"],
  Get: ["entity: Expr", "key: Expr", "type: TokenType"],
  Grouping: ["expression: Expr"],
  Key: ["name: Token"],
  Logical: ["left: Expr", "operator: Token", "right: Expr"],
  List: ["value: Expr[]"],
  Literal: ["value: any"],
  New: ["clazz: Expr", "args: Expr[]"],
  NullCoalescing: ["left: Expr", "right: Expr"],
  Postfix: ["entity: Expr", "increment: number"],
  Set: ["entity: Expr", "key: Expr", "value: Expr"],
  Pipeline: ["left: Expr", "right: Expr"],
  Spread: ["value: Expr"],
  Template: ["value: string"],
  Ternary: ["condition: Expr", "thenExpr: Expr", "elseExpr: Expr"],
  Typeof: ["value: Expr"],
  Unary: ["operator: Token", "right: Expr"],
  Variable: ["name: Token"],
  Void: ["value: Expr"],
};

// Keep public field order, including the trailing optional-call flag.
function generateConstructor(name, fields, node) {
  const args = [...fields, node ? "line: number = 0" : "line: number"];
  const declarations = fields.map(field => "    public " + field + ";");
  if (name === "Call") {
    declarations.push("    public optional: boolean;");
    args.push("optional = false");
  }
  const lines = [...declarations, "", `    constructor(${args.join(", ")}) {`, "        super();"];
  if (node) lines.push(`        this.type = '${name.toLowerCase()}';`);
  for (const arg of args) {
    const field = arg.split(/[: ]/)[0];
    lines.push(`        this.${field} = ${field};`);
  }
  return lines.join("\n") + "\n    }\n";
}

function generate(base, schema, filename, header) {
  const node = base === "KNode";
  const parameters = node ? "<R, Parent = Node>" : "<R>";
  const visitor = base + "Visitor" + (node ? "<R, Parent>" : "<R>");
  const parent = node ? ", parent?: Parent" : "";
  const accept = `accept<R>(visitor: ${visitor}${parent}): R`;
  const inheritance = node ? "<Parent = Node> extends KNode<Parent>" : " extends Expr";
  const indent = node ? "    " : "  ";
  let file = header + `${indent}public abstract ${accept};\n}\n\n`;
  if (!node) file += "// tslint:disable-next-line\n";
  file += `export interface ${base}Visitor${parameters} {\n`;
  for (const name of Object.keys(schema)) {
    file += `    visit${name}${base}(${base.toLowerCase()}: ${name}${node ? "<Parent>" : ""}${parent}): R;\n`;
  }
  file += "}\n\n";
  for (const [name, fields] of Object.entries(schema)) {
    file += `export class ${name}${inheritance} {\n${generateConstructor(name, fields, node)}
${indent}public ${accept} {
${indent}    return visitor.visit${name}${base}(this${node ? ", parent" : ""});
${indent}}

${indent}public toString(): string {
${indent}    return '${base}.${name}';
${indent}}
}

`;
  }
  emit(filename, file);
}

function emit(filename, file) {
  const path = `src/types/${filename}.ts`;
  if (process.argv.includes("--check")) {
    if (file !== fs.readFileSync(path, "utf8").replaceAll("\r\n", "\n")) throw Error(`Run pnpm generator to update ${path}`);
  } else fs.writeFileSync(path, file);
}

generate("KNode", NodeAST, "nodes", `export abstract class KNode<Parent = Node> {
    public line: number;
    public type: string;
`);

generate("Expr", ExpressionAST, "expressions", `import { Token, TokenType } from './token';

export abstract class Expr {
  public result: any;
  public line: number;
  // tslint:disable-next-line
  constructor() { }
`);

// Individual constants let consumers omit the public error table. Keep
// the values literal so the minifier can inline single-use codes.
const { KErrorCode } = require("../src/types/error-codes.ts");
emit("codes", "// Generated from error-codes.ts by pnpm generator.\n" +
  Object.entries(KErrorCode).map(([key, code]) => `export const ${key} = "${code}";\n`).join(""));

// Resolve token references at build time while keeping names and spellings
// available at runtime for the scanner.
const { definitions } = require("../src/types/token.ts");
emit("token-ids", [
  "// Generated from token.ts by pnpm generator.",
  ...definitions.map(([name], id) => `export const ${name} = ${id};`),
  "",
].join("\n"));
