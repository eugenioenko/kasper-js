// Token identity preserves exact source locations, even for shorthand keys.
// Never invoke the interpreter or infer references from adjacent punctuation.
export function templateReferences(expressions, locals, directive) {
    const reads = new Set();
    const templates = [];
    const pending = [];
    const seen = new Set();
    let scope = locals;
    function push(expr, names = scope) {
        if (expr)
            pending.push({ expr, scope: names });
    }
    // A short-circuited arm may never initialize its assignments.
    function conditional(expr) {
        push(expr, directive === "@let" ? new Set(scope) : scope);
    }
    function pushAll(items) {
        for (let i = items.length; i;)
            push(items[--i]);
    }
    function read(token) {
        if (token.name === "Identifier" && !scope.has(token.lexeme))
            reads.add(token);
    }
    // Stack children in reverse source order. Template literals have no name
    // token, so their scopes follow the order of the scanner's template tokens.
    const visitor = {
        visitVariableExpr: e => read(e.name),
        visitAssignExpr(e) {
            if (directive === "@let")
                pending.push({ name: e.name, initializer: e.value, scope });
            else
                read(e.name);
            push(e.value);
        },
        visitEachExpr(e) {
            pending.push({ name: e.name, scope });
            if (e.key)
                pending.push({ name: e.key, scope });
            push(e.iterable);
        },
        visitArrowFunctionExpr(e) {
            const params = new Set(scope);
            // An arrow assigned directly to a local can call itself later.
            const binding = pending[pending.length - 1];
            if (binding && "name" in binding && binding.initializer === e)
                params.add(binding.name.lexeme);
            for (const param of e.params)
                params.add(param.lexeme);
            push(e.body, params);
        },
        visitTemplateExpr() { templates.push(new Set(scope)); },
        visitKeyExpr() { },
        visitLiteralExpr() { },
        visitGetExpr(e) { push(e.key); push(e.entity); },
        visitSetExpr(e) { push(e.value); push(e.key); push(e.entity); },
        visitCallExpr(e) { pushAll(e.args); push(e.callee); },
        visitNewExpr(e) { pushAll(e.args); push(e.clazz); },
        visitTernaryExpr(e) { conditional(e.elseExpr); conditional(e.thenExpr); push(e.condition); },
        visitBinaryExpr(e) { push(e.right); push(e.left); },
        visitLogicalExpr(e) { conditional(e.right); push(e.left); },
        visitNullCoalescingExpr(e) { conditional(e.right); push(e.left); },
        visitPipelineExpr(e) { push(e.right); push(e.left); },
        visitDictionaryExpr: e => pushAll(e.properties),
        visitListExpr: e => pushAll(e.value),
        visitGroupingExpr: e => push(e.expression),
        visitPostfixExpr: e => push(e.entity),
        visitUnaryExpr: e => push(e.right),
        visitSpreadExpr: e => push(e.value),
        visitDebugExpr: e => push(e.value),
        visitTypeofExpr: e => push(e.value),
        visitVoidExpr: e => push(e.value),
    };
    pushAll(expressions);
    while (pending.length) {
        const item = pending.pop();
        // A declaration is visible only after its initializer or iterable.
        if ("name" in item) {
            item.scope.add(item.name.lexeme);
            continue;
        }
        // Compound assignments can share a receiver or index subtree.
        if (seen.has(item.expr))
            continue;
        seen.add(item.expr);
        scope = item.scope;
        item.expr.accept(visitor);
    }
    return { reads, templates };
}
