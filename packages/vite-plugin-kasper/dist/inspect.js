import ts from "typescript";
import { ExpressionParser, Scanner, TemplateParser } from "kasper-js";
export function inspect(source, file, checkScript = false) {
    const diagnostics = [];
    const lines = source.split(/\r?\n/);
    function report(offset, code, message, hint) {
        const prefix = source.slice(0, offset);
        const line = prefix.split("\n").length;
        const column = prefix.length - prefix.lastIndexOf("\n");
        diagnostics.push({ file, line, column, code, message, hint, excerpt: lines[line - 1] });
    }
    function block(tag) {
        const open = "<" + tag + ">";
        const start = source.indexOf(open);
        if (start === -1)
            return { text: "", offset: 0 };
        const offset = start + open.length;
        const end = source.indexOf("</" + tag + ">", offset);
        if (end < 0)
            report(start, "SFC001", "Unclosed " + open, "Add </" + tag + ">.");
        return { text: source.slice(offset, end < 0 ? undefined : end), offset };
    }
    const script = block("script");
    const template = block("template");
    const style = block("style");
    const ast = ts.createSourceFile(file + ".ts", script.text, ts.ScriptTarget.Latest, true);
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
    function expression(value, offset, each = false) {
        try {
            const tokens = new Scanner().scan(value);
            const parser = new ExpressionParser();
            if (each)
                parser.foreach(tokens);
            else
                parser.parse(tokens, value);
        }
        catch (e) {
            parserError(e, offset, each ? 'Use @each="item of items.value".' : "Check this expression for missing operands or delimiters.");
        }
    }
    function walk(nodes) {
        let conditional = false;
        for (const node of nodes) {
            const attrs = node.attributes ?? [];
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
                    expression(value, offset, name === "@each");
                }
                else {
                    for (const m of value.matchAll(/\{\{([\s\S]+?)\}\}/g))
                        expression(m[1], offset + m.index + 2);
                }
            }
            if (node.children)
                walk(node.children);
        }
    }
    try {
        walk(new TemplateParser().parse(template.text));
    }
    catch (error) {
        const err = error;
        parserError(error, location(err.line ?? 1, err.col), "Check the opening and closing tags near this location.");
    }
    const first = template.offset + template.text.length - template.text.trimStart().length;
    const origin = { file: file.split(/[\\/]/).pop(), offset: source.slice(0, first).split("\n").length - 1 };
    return { className, exportOffset, imports, diagnostics, origin, template: template.text.trim(), style: style.text.trim(),
        script: source.slice(0, script.offset).replace(/[^\r\n]/g, " ") + script.text };
}
export function formatDiagnostic(d) {
    return `${d.file}:${d.line}:${d.column} [${d.code}] ${d.message}\n${d.excerpt}\n${" ".repeat(d.column - 1)}^\n${d.hint}`;
}
