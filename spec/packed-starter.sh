#!/usr/bin/env bash
# Exercise npm's actual file selection and bin links, including after a template build.
set -euo pipefail
reference="$PWD/llms.txt"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

for package in . packages/vite-plugin-kasper packages/create-kasper-app; do
  (cd "$package" && npm pack --silent --pack-destination "$work")
done

cd "$work"
tar -xzf create-kasper-app-*.tgz
test ! -e package/template/node_modules
test ! -e package/template/dist
node package/index.js "$work/examples/widget"
cd examples/widget
node -e 'require("node:assert/strict").equal(require("./package.json").name, "widget")'
# Exercise this checkout as a consumer without publishing anything to npm.
npm install --no-audit --no-fund "$work"/kasper-js-*.tgz "$work"/vite-plugin-kasper-*.tgz
grep -Fq 'node_modules/kasper-js/llms.txt' AGENTS.md
cmp "$reference" node_modules/kasper-js/llms.txt
npm run type-check
node_modules/.bin/kasper-check --json src
npm run build
test -s dist/index.html

# Verify that the published CLI can explain a broken component to an agent.
cat > src/Broken.kasper <<'COMPONENT'
<template>
  <p>{{count + }}</p>
</template>
<script>export class Broken {}</script>
COMPONENT
if node_modules/.bin/kasper-check --json src > issues.json; then
  echo "Expected an expression diagnostic for Broken.kasper" >&2
  exit 1
fi
node -e '
  const assert = require("node:assert/strict");
  const [issue] = require("./issues.json");
  assert.equal(issue.file, "src/Broken.kasper");
  assert.equal(issue.line, 2);
  assert.equal(issue.code, "K004-3");
  assert.ok(issue.hint);
'

# Check all named templates against the same packed packages without six installs.
for kind in dashboard saas shop spa widget landing; do
  dest="$work/examples/starter-$kind"
  node "$work/package/index.js" "$dest" --template "$kind"
  (
    cd "$dest"
    test ! -d src/components
    cmp "$work/examples/widget/AGENTS.md" AGENTS.md
    ln -s "$work/examples/widget/node_modules" node_modules
    node_modules/.bin/kasper-check src
    npm run type-check
    npm run build
    test -s dist/index.html
  )
done
