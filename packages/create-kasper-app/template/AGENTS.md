# Working with Kasper.js

Before editing Kasper components, read the relevant sections of
`node_modules/kasper-js/llms.txt` for the installed runtime's syntax and APIs.
If the file is missing, check the installed versions of `kasper-js` and
`vite-plugin-kasper` before using the [online reference](https://kasperjs.top/llms.txt).
The website may describe newer features.

After editing components, run `npm run type-check` and `npm run build`.
Fix errors in the source files under `src/`. The plugin regenerates
`node_modules/.kasper/` during type checks.
