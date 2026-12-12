import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import kasper from 'vite-plugin-kasper';

// Keep the npm package for editor types. Run the repository build when available.
// StackBlitz imports only demos/, so it needs a standalone build with template unwrapping.
const local = fileURLToPath(new URL('../dist/kasper.js', import.meta.url));
const standalone = 'https://cdn.jsdelivr.net/gh/eugenioenko/kasper-js@90926a74795b/dist/kasper.min.js';

export default defineConfig({
  plugins: [kasper()],
  resolve: { alias: { 'kasper-js': existsSync(local) ? local : standalone } },
});
