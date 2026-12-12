import ts from "typescript";
import { ExpressionParser, Interpreter, Scanner, TemplateParser } from "kasper-js";
// Use the runtime delimiter rules without evaluating user expressions.
class Placeholders extends Interpreter {
    static visit(text, literal, visit) {
        if (typeof this.interpolate === "function") {
            this.interpolate(text, (source, start) => {
                visit(source, start);
                return "";
            }, literal);
        }
        else {
            // Older peers only handled non-nested double braces.
            for (const m of text.matchAll(/\{\{([\s\S]+?)\}\}/g))
                visit(m[1], m.index + 2);
        }
    }
}
export function inspect(source, file, checkScript = false) {
    const warnings = [];
    const diagnostics = [];
    const lines = source.split(/\r?\n/);
    function report(offset, code, message, hint, output = diagnostics) {
        const prefix = source.slice(0, offset);
        const line = prefix.split("\n").length;
        const column = prefix.length - prefix.lastIndexOf("\n");
        output.push({ file, line, column, code, message, hint, excerpt: lines[line - 1] });
    }
    function block(tag) {
        const open = "<" + tag + ">";
        const start = source.indexOf(open);
        if (start === -1)
            return { text: "", offset: 0 };
        const offset = start + open.length;
        tag = tag.split(" ")[0];
        const end = source.indexOf("</" + tag + ">", offset);
        if (end < 0)
            report(start, "SFC001", "Unclosed " + open, "Add </" + tag + ">.");
        return { text: source.slice(offset, end < 0 ? undefined : end), offset };
    }
    const script = block("script");
    const template = block("template");
    const scoped = source.includes("<style scoped>");
    const style = block(scoped ? "style scoped" : "style");
    let hash = 0;
    for (const char of file)
        hash = Math.imul(31, hash) + char.charCodeAt(0) | 0;
    const scope = scoped ? "k" + (hash >>> 0).toString(36) : "";
    const members = new Set(("args ref render computed effect resource watch $instance $event $slots this true false null undefined NaN Infinity window document navigator console Math Object String Array Number JSON Date Intl Boolean RegExp Set Map Promise Error URL localStorage sessionStorage alert confirm prompt parseInt parseFloat encodeURIComponent decodeURIComponent history location setTimeout clearTimeout").split(" "));
    const used = new Set();
    function references(node) {
        if (ts.isImportDeclaration(node))
            return;
        if (ts.isIdentifier(node))
            used.add(node.text);
        ts.forEachChild(node, references);
    }
    const ast = ts.createSourceFile(file + ".ts", script.text, ts.ScriptTarget.Latest, true);
    references(ast);
    if (checkScript) {
        const result = ts.transpileModule(script.text, {
            compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
            reportDiagnostics: true,
        });
        for (const diagnostic of result.diagnostics ?? []) {
            report(script.offset + (diagnostic.start ?? 0), "TS" + diagnostic.code, ts.flattenDiagnosticMessageText(diagnostic.messageText, " "), "Check the TypeScript syntax here.");
        }
    }
    const imports = [];
    let className = "";
    let exportOffset = 0;
    for (const node of ast.statements) {
        if (ts.isClassDeclaration(node) && node.name &&
            node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword) &&
            !node.modifiers.some(m => m.kind === ts.SyntaxKind.DefaultKeyword)) {
            if (className)
                report(script.offset + node.getStart(), "SFC003", "Multiple exported component classes", "Keep one named component class per file.");
            for (const member of node.members)
                if (member.name)
                    members.add(member.name.getText(ast));
            className = node.name.text;
            exportOffset = script.offset + node.modifiers.find(m => m.kind === ts.SyntaxKind.ExportKeyword).getStart(ast);
        }
        if (!ts.isImportDeclaration(node))
            continue;
        const clause = node.importClause;
        if (!clause || clause.isTypeOnly)
            continue;
        if (clause.name)
            imports.push(clause.name.text);
        const bindings = clause.namedBindings;
        if (bindings && ts.isNamespaceImport(bindings))
            imports.push(bindings.name.text);
        else if (bindings) {
            for (const item of bindings.elements)
                if (!item.isTypeOnly)
                    imports.push(item.name.text);
        }
    }
    if (!className)
        report(script.offset, "SFC002", "Missing named component export", "Use <script>export class MyComponent extends Component {}</script>.");
    const lineStarts = [0];
    for (const m of template.text.matchAll(/\n/g))
        lineStarts.push(m.index + 1);
    function location(line, column = 1) {
        return template.offset + Math.min(template.text.length, (lineStarts[line - 1] ?? template.text.length) + Math.max(0, column - 1));
    }
    function parserError(error, offset, hint) {
        const err = error;
        report(offset, err.code ?? "SFC004", err.message.split("\n")[0].replace(/^\[.+?\] /, ""), hint);
    }
    function placeholders(value, offset, names, literal = false) {
        try {
            Placeholders.visit(value, literal, (source, start) => expression(source, offset + start, names));
        }
        catch (error) {
            parserError(error, offset, "Check the interpolation delimiters.");
        }
    }
    function expression(value, offset, names, each = false) {
        try {
            const tokens = new Scanner().scan(value);
            const parser = new ExpressionParser();
            if (each)
                parser.foreach(tokens);
            else
                parser.parse(tokens, value);
            const starts = [0];
            for (const m of value.matchAll(/\n/g))
                starts.push(m.index + 1);
            for (const [i, token] of tokens.entries()) {
                const key = token.lexeme;
                const start = offset + starts[token.line - 1] + token.col - 1 - key.length;
                if (token.name === "Template")
                    placeholders(token.literal, start + 1, names, true);
                if (token.name !== "Identifier" || [".", "?."].includes(tokens[i - 1]?.lexeme) || tokens[i + 1]?.lexeme === ":" || ["of", "with"].includes(key))
                    continue;
                used.add(key);
                if (!names.has(key) && !imports.includes(key) && !key.startsWith("$")) {
                    report(start, "W001", "Unknown template name " + key, "Check spelling or declare a field, method or import. Parent scope and custom globals are resolved at runtime.", warnings);
                }
            }
        }
        catch (e) {
            parserError(e, offset, each ? 'Use @each="item of items.value".' : "Check this expression for missing operands or delimiters.");
        }
    }
    function walk(nodes, siblings = new Set(members)) {
        let conditional = false;
        for (const node of nodes) {
            const attrs = node.attributes ?? [];
            const local = attrs.find(a => a.name === "@let")?.value?.match(/^\s*([\w$]+)/);
            if (local)
                siblings.add(local[1]);
            const names = new Set(siblings);
            const loop = attrs.find(a => a.name === "@each")?.value?.match(/^\s*([\w$]+)(?:\s+with\s+([\w$]+))?\s+of/);
            if (loop)
                for (const key of loop.slice(1))
                    if (key)
                        names.add(key);
            const structural = attrs.filter(a => ["@if", "@elseif", "@else", "@each"].includes(a.name));
            const branch = structural[0];
            if (structural.length > 1) {
                report(location(structural[1].line), "K003-9", "Multiple structural directives", "Move one directive to a wrapping <void>.");
            }
            if ((branch?.name === "@else" || branch?.name === "@elseif") && !conditional) {
                report(location(branch.line), "K003-7", "Orphaned " + branch.name, "Place this element immediately after @if or @elseif.");
            }
            conditional = branch?.name === "@if" || branch?.name === "@elseif";
            for (const part of [node, ...attrs]) {
                const value = part.value ?? "";
                if (!value)
                    continue;
                const start = location(part.line);
                const offset = Math.max(start, source.indexOf(value, start));
                const name = part.name ?? "";
                if (name.startsWith("@") && !["@ref", "@name", "@slot", "@path"].includes(name)) {
                    if (name === "@bind" && (/\.value\s*$/.test(value) || attrs.some(a => a.name === "@checked" || a.name === "@value" && !attrs.some(t => t.name === "type" && t.value === "radio")))) {
                        report(offset, "W003", "Conflicting or read-only binding", 'Use @bind="field" alone and pass a writable signal.', warnings);
                    }
                    expression(value, offset, names, name === "@each");
                }
                else
                    placeholders(value, offset, names);
            }
            if (node.children)
                walk(node.children, names);
        }
    }
    try {
        walk(new TemplateParser().parse(template.text));
    }
    catch (error) {
        const err = error;
        parserError(error, location(err.line ?? 1, err.col), "Check the opening and closing tags near this location.");
    }
    for (const name of imports) {
        if (!used.has(name))
            report(script.offset + script.text.indexOf(name), "W002", "Unused import " + name, "Remove the binding or use it in the component or template.", warnings);
    }
    const first = template.offset + template.text.length - template.text.trimStart().length;
    const origin = { file: file.split(/[\\/]/).pop(), offset: source.slice(0, first).split("\n").length - 1 };
    return { className, exportOffset, imports, diagnostics, warnings, origin, scope, template: template.text.trim(),
        style: scoped ? `@scope ([data-k-scope="${scope}"]) to (:scope [data-k-scope]) {\n${style.text}\n}` : style.text.trim(),
        script: source.slice(0, script.offset).replace(/[^\r\n]/g, " ") + script.text };
}
export function formatDiagnostic(d) {
    return `${d.file}:${d.line}:${d.column} [${d.code}] ${d.message}\n${d.excerpt}\n${" ".repeat(d.column - 1)}^\n${d.hint}`;
}
