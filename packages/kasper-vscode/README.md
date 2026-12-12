# Kasper.js for VS Code

Open a .kasper file for embedded HTML, TypeScript and CSS highlighting. Use **ksfc** to start a counter, **ksignal** for a field, **keach** for a keyed row or **kbind** for an input. Type @ for directive suggestions or trigger suggestions inside an expression. Press F12 on a template name to find a class member or the local import declaration.

Diagnostics run on unsaved text using the bundled Vite component checker. Click a Kasper code to look up a repair. It checks syntax, structure and likely mistakes. Run your project type checker for cross-file types. The extension does not load project scripts.

## Install a development build

In a checkout with Node 24 and pnpm 10, run these commands.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter vite-plugin-kasper build
cd packages/kasper-vscode
npm run package
code --install-extension kasper-vscode-0.1.0.vsix
```

Run `npm run build && npm test` for a local provider check. To debug in an isolated extension host, open this folder as an extension development path in VS Code.
