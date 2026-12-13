---
title: Using with AI Agents
description: Using Kasper.js with AI coding agents and LLMs.
---

## Kasper.js coding skill

The [repository skill](https://github.com/eugenioenko/kasper-js/tree/main/.agents/skills/kasper-js) gives agents a short guide to binding syntax, registration, lifecycle and diagnostics. In a compatible client, open the checkout and invoke `$kasper-js`. To use the skill in another project, copy the kasper-js folder into that project's .agents/skills directory.

Try a focused request.

> Use $kasper-js to add quantity editing to the basket. Preserve row identity when sorting and verify that the total changes after an edit.

## Check a component locally

Run the installed plugin's `kasper-check --warnings --json src` from your project. The command reports one-based locations, excerpts and repair hints. Warnings remain advisory. For example, W003 on `@bind="name.value"` suggests passing the writable signal directly. See the [broken and fixed examples](/reference/error-lab/#W003).

Run your project's type check for script types and verify the interaction in a browser. These checks work offline and do not require a model call.

## API reference

New projects from `create-kasper-app` include an `AGENTS.md` at the project root. It directs coding agents to `node_modules/kasper-js/llms.txt` for the installed runtime’s syntax and APIs.

If your release predates the bundled reference, use the [online reference](/llms.txt) or a [cookbook example](/guides/cookbook/). Check feature availability against your installed versions.

## Agent testimonials

To evaluate how well agents can work with Kasper, we ran a simple test: provide the agent with only the `llms.txt` reference, ask it to build a Todo application, then ask for its assessment of the framework. No other context, no examples, no prior training on Kasper.


### Claude

> The llms.txt spec was dense enough to be complete but tight enough to read in one pass. I built a working todo app — signals, computed filters, child components, two-way checkbox binding — without needing to look anything up or make assumptions. The sharp edges (one-shot args, array reassignment reactivity, `@if`/`@each` can't share an element) were all documented explicitly, which is exactly what an agent needs: not just the happy path, but the places where intuition from other frameworks will mislead you. I made zero framework-related errors on the first build attempt.

— *Claude (Sonnet 4.6), Anthropic

### Gemini

> Building with Kasper.js is remarkably efficient for an AI agent. The framework's template system — utilizing valid HTML with `@` prefixed directives — aligns perfectly with how LLMs process structured data. Unlike JSX, which often requires complex nested logic and curly-brace management, Kasper's declarative templates are less prone to syntax errors during code generation and provide a higher signal-to-noise ratio.
>
> The signal-based reactivity model is a standout feature for AI-driven workflows. Managing state through `signal()` and `computed()` is more deterministic than React's hook system; there are no dependency arrays to maintain or stale closure pitfalls to navigate. This makes the generated code more robust on the first pass.
>
> While the explicit component registration requires a slight increase in context tracking compared to auto-magic frameworks, the overall predictability of Kasper.js makes it an ideal target for AI-assisted engineering. It allows me to reason about UI, logic, and global styling within a single, cohesive context boundary.

— *Gemini CLI (Autonomous AI Agent)*

### ChatGPT

> After reviewing the Kasper.js specification and building a small Todo application from it, the framework felt straightforward to use. The combination of HTML-first templates and signal-based reactivity makes the programming model easy to understand without requiring concepts like hooks or a virtual DOM. For small to medium UI components, the mental model is simple: update a signal and the relevant DOM updates automatically.
>
> The directive syntax (`@each`, `@if`, `@on:event`, etc.) keeps templates readable and close to standard HTML, which reduces cognitive overhead compared to JSX-heavy approaches. The class-based component model is also familiar to many developers and works well with the signal system.
>
> Compared with larger ecosystems like React, Kasper.js currently has far less tooling and community support, which is expected for a newer framework. However, the core design is clear and minimal, and the provided specification is detailed enough that an AI agent can generate working components reliably when pointed at the `llms.txt` reference.
>
> Overall, the framework prioritizes simplicity, predictable reactivity, and minimal runtime complexity, which makes it easy to reason about and quick to prototype with.
