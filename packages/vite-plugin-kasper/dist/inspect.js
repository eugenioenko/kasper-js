import { templateReferences } from "./references.js";
import ts from "typescript";
import { blocks, paddedScript } from "./blocks.js";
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
function templateLocator(source, cursor) {
    // Follow the parsed nodes in source order. Comments and closing tags
    // are absent from the tree, so skip them between siblings.
    const gap = /(?:\s|<!--[\s\S]*?-->|<\/[^>]*>)+/y;
    const assignment = /\s*=\s*["']?/y;
    const entity = /&(?:amp|lt|gt|apos|quot|nbsp);/y;
    function consume(value, raw) {
        const start = cursor;
        if (raw || !source.slice(start, start + value.length).includes("&")) {
            cursor += value.length;
            return i => start + i;
        }
        // Each entity decoded by TemplateParser occupies one code unit.
        // Only encoded values need a map from decoded indices back to the file.
        const positions = [cursor];
        for (let i = 0; i < value.length; i++) {
            entity.lastIndex = cursor;
            cursor = source[cursor] === "&" && entity.test(source) ? entity.lastIndex : cursor + 1;
            positions.push(cursor);
        }
        return i => positions[i];
    }
    return (node) => {
        gap.lastIndex = cursor;
        if (gap.test(source))
            cursor = gap.lastIndex;
        if (node.type === "element")
            cursor = source.indexOf(node.name, cursor + 1) + node.name.length;
        if (node.type === "doctype")
            cursor = source.indexOf(node.value, cursor + "<!doctype".length);
        const parts = (node.attributes ?? [node]).map(({ name = "", value = "" }) => {
            const start = name ? source.indexOf(name, cursor) : cursor;
            cursor = start + name.length;
            assignment.lastIndex = cursor;
            if (name && assignment.test(source))
                cursor = assignment.lastIndex;
            return { name, value, start, at: consume(value, node.type === "doctype") };
        });
        if (node.type !== "text")
            cursor = source.indexOf(">", cursor) + 1;
        return parts;
    };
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
    const { script, template, style, scoped } = blocks(source, (start, open, tag) => report(start, "SFC001", "Unclosed " + open, "Add </" + tag + ">."));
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
    const importNames = [];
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
            importNames.push(clause.name);
        const bindings = clause.namedBindings;
        if (bindings && ts.isNamespaceImport(bindings))
            importNames.push(bindings.name);
        else if (bindings) {
            for (const item of bindings.elements)
                if (!item.isTypeOnly)
                    importNames.push(item.name);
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
    function placeholders(value, at, names, literal = false) {
        try {
            Placeholders.visit(value, literal, (source, start) => expression(source, i => at(start + i), names));
        }
        catch (error) {
            parserError(error, at(0), "Check the interpolation delimiters.");
        }
    }
    // Older scanners undercount columns after multi-character operators.
    // Follow their emitted lexemes, skipping only whitespace and comments.
    const trivia = /(?:[ \t\n\r]|\/\/[^\n]*|\/\*[\s\S]*?\*\/)+/y;
    function expression(value, at, names, directive = "") {
        const each = directive === "@each";
        const scanner = new Scanner();
        function next(end) {
            trivia.lastIndex = end;
            return trivia.test(value) ? trivia.lastIndex : end;
        }
        try {
            const tokens = scanner.scan(value);
            const parser = new ExpressionParser();
            const expressions = each ? [parser.foreach(tokens)] : parser.parse(tokens, value);
            const { reads, templates } = templateReferences(expressions, names, directive);
            let end = 0, template = 0;
            for (const token of tokens) {
                const key = token.lexeme;
                const start = next(end);
                end = start + key.length;
                if (token.name === "Template") {
                    // Older foreach parsers may leave trailing tokens outside the tree.
                    placeholders(token.literal, i => at(start + 1 + i), templates[template++] ?? names, true);
                }
                if (!reads.has(token))
                    continue;
                used.add(key);
                if (!members.has(key) && !key.startsWith("$")) {
                    report(at(start), "W001", "Unknown template name " + key, "Check spelling or declare a field, method or import. Parent scope and custom globals are resolved at runtime.", warnings);
                }
            }
        }
        catch (e) {
            const err = e;
            // Keep a malformed @each header anchored to its declaration.
            let offset = at(0);
            if (err.line && err.col !== undefined && (!each || err.line > 1)) {
                // Parser errors carry the offending token's coordinates. A scanner
                // failure leaves only the tokens preceding the invalid character.
                let start = next(0);
                for (const token of scanner.tokens) {
                    if (token.line === err.line && token.col === err.col)
                        break;
                    start = next(start + token.lexeme.length);
                }
                offset = at(err.col ? start : value.trimEnd().length);
            }
            parserError(e, offset, each ? 'Use @each="item of items.value".' : "Check this expression for missing operands or delimiters.");
        }
    }
    const locate = templateLocator(source, template.offset);
    function walk(nodes, siblings = new Set()) {
        let conditional = false;
        for (const node of nodes) {
            const attrs = locate(node);
            const structural = attrs.filter(a => ["@if", "@elseif", "@else", "@each"].includes(a.name));
            const branch = structural[0];
            if (structural.length > 1) {
                report(structural[1].start, "K003-9", "Multiple structural directives", "Move one directive to a wrapping <void>.");
            }
            if ((branch?.name === "@else" || branch?.name === "@elseif") && !conditional) {
                report(branch.start, "K003-7", "Orphaned " + branch.name, "Place this element immediately after @if or @elseif.");
            }
            conditional = branch?.name === "@if" || branch?.name === "@elseif";
            // Alternate declarations stop at their branch. A loop introduces
            // its aliases only for the row, regardless of attribute order.
            const outer = branch?.name === "@else" || branch?.name === "@elseif" ? new Set(siblings) : siblings;
            const local = attrs.find(a => a.name === "@let");
            if (local)
                expression(local.value, local.at, outer, local.name);
            const names = new Set(outer);
            const loop = attrs.find(a => a.name === "@each");
            if (loop)
                expression(loop.value, loop.at, names, loop.name);
            for (const attr of attrs) {
                const { name, value, at } = attr;
                if (!value || attr === local || attr === loop)
                    continue;
                if (name === "@let" || name === "@each") {
                    // Validate duplicate declarations without introducing more names.
                    expression(value, at, new Set(names), name);
                    continue;
                }
                if (name === "@ref" || name === "@slot" || (node.name === "slot" && name === "@name") ||
                    (node.name === "route" && name === "@path"))
                    continue;
                if (name.startsWith("@")) {
                    if (name === "@bind" && (/\.value\s*$/.test(value) || attrs.some(a => a.name === "@checked" || a.name === "@value" && !attrs.some(t => t.name === "type" && t.value === "radio")))) {
                        report(at(0), "W003", "Conflicting or read-only binding", 'Use @bind="field" alone and pass a writable signal.', warnings);
                    }
                    expression(value, at, names, name);
                }
                else
                    placeholders(value, at, names);
            }
            if (node.children)
                walk(node.children, names);
        }
    }
    const imports = importNames.map(id => id.text);
    for (const name of imports)
        members.add(name);
    try {
        walk(new TemplateParser().parse(template.text));
    }
    catch (error) {
        const err = error;
        parserError(error, location(err.line ?? 1, err.col), "Check the opening and closing tags near this location.");
    }
    for (const id of importNames) {
        if (!used.has(id.text))
            report(script.offset + id.getStart(ast), "W002", "Unused import " + id.text, "Remove the binding or use it in the component or template.", warnings);
    }
    const first = template.offset + template.text.length - template.text.trimStart().length;
    const origin = { file: file.split(/[\\/]/).pop(), offset: source.slice(0, first).split("\n").length - 1 };
    return { className, exportOffset, imports, diagnostics, warnings, origin, scope, template: template.text.trim(),
        style: scoped ? `@scope ([data-k-scope="${scope}"]) to (:scope [data-k-scope]) {\n${style.text}\n}` : style.text.trim(),
        script: paddedScript(source, script) };
}
export function formatDiagnostic(d) {
    return `${d.file}:${d.line}:${d.column} [${d.code}] ${d.message}\n${d.excerpt}\n${" ".repeat(d.column - 1)}^\n${d.hint}`;
}
