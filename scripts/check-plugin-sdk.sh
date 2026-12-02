#!/usr/bin/env bash
# Packs the SDK, makes a new plugin and a new theme from its templates in a folder outside the repository,
# builds them and checks the rules of the build:
# - the entry file has a hash in its name and the build writes it into the manifest;
# - the Tailwind classes of the project are in their own CSS file, which the manifest names;
# - a new theme has every value, image and part name of the contract;
# - a library that the project brings gets the React of Volt through the stand-ins;
# - a build fails when it would bring Volt code or a second copy of a library that Volt shares.
# The new projects get vite, TypeScript, Tailwind and the React types from the npm registry.
# The npm cache of the check stays in the work folder.
# Usage: scripts/check-plugin-sdk.sh [work folder outside the repository]
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
WORK=${1:-$(mktemp -d)}
mkdir -p "$WORK" && WORK=$(cd "$WORK" && pwd)
case "$WORK/" in "$ROOT"/*) echo "FAIL: the work folder must be outside the repository"; exit 1 ;; esac
export npm_config_cache="$WORK/npm-cache" npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false

fail() { echo "FAIL: $*"; exit 1; }

rm -rf "$WORK/pack" "$WORK/plugin" "$WORK/theme"
mkdir "$WORK/pack"
(cd "$ROOT/packages/plugin-sdk" && npm pack --silent --pack-destination "$WORK/pack" > /dev/null)
SDK=$(ls "$WORK"/pack/volt-plugin-sdk-*.tgz)
echo "Packed $(basename "$SDK")"

cd "$WORK"
npx --yes --package="$SDK" volt-plugin create plugin greeter --dir plugin --sdk "$SDK" > /dev/null
npx --yes --package="$SDK" volt-plugin create theme dusk --dir theme --sdk "$SDK" > /dev/null

for project in plugin theme; do
  (cd "$WORK/$project" && npm install --silent > /dev/null && npm run --silent build > /dev/null) || fail "the new $project does not build"
  echo "OK: the new $project builds"
done

node --input-type=module - "$WORK" <<'JS'
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const work = process.argv[2];
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const check = (isTrue, text) => { if(!isTrue) { console.log(`FAIL: ${ text }`); process.exit(1); } console.log(`OK: ${ text }`); };
const contract = name => readJson(join(work, 'theme/node_modules/volt-plugin-sdk/contract', name));

for(const [ kind, manifestFile ] of [ [ 'plugin', 'plugin.json' ], [ 'theme', 'theme.json' ] ])
{
    const dist = join(work, kind, 'dist');
    const manifest = readJson(join(dist, manifestFile));
    const css = (manifest.styles ?? []).filter(file => /^style-[\w-]+\.css$/.test(file));

    check(/^index-[\w-]{8}\.js$/.test(manifest.entry) && existsSync(join(dist, manifest.entry)), `the ${ kind } manifest names the hashed entry file ${ manifest.entry }`);
    check(css.length === 1 && /tailwindcss/.test(readFileSync(join(dist, css[0]), 'utf8')), `the ${ kind } manifest names its Tailwind file ${ css[0] }`);
    check(!/@layer base\{/.test(readFileSync(join(dist, css[0]), 'utf8')), `the Tailwind file of the ${ kind } has no base styles of its own`);
}

const plugin = readFileSync(join(work, 'plugin/dist', readJson(join(work, 'plugin/dist/plugin.json')).entry), 'utf8');

check(/bg-sky-100/.test(readFileSync(join(work, 'plugin/dist', readJson(join(work, 'plugin/dist/plugin.json')).styles.at(-1)), 'utf8')) && /bg-sky-100/.test(plugin), 'the Tailwind file holds the classes that the plugin uses');

const theme = readJson(join(work, 'theme/dist/theme.json'));
const values = contract('values.json');
const { images, drawnWhenGiven } = contract('images.json');
const standardImages = readdirSync(join(work, 'theme/node_modules/volt-plugin-sdk/standard-images')).map(file => file.replace(/\.[a-z]+$/, ''));
const themeCss = readFileSync(join(work, 'theme/dist/theme.css'), 'utf8');

check(values.names.every(name => theme.tokens[name] === values.standard[name]), `the new theme has all ${ values.names.length } values with their standard value`);
check(Object.keys(images).filter(name => standardImages.includes(name) && !drawnWhenGiven.includes(name)).every(name => theme.images[name]), `the new theme has the ${ Object.keys(theme.images).length } images that have a standard file`);
check(contract('part-names.json').names.every(name => themeCss.includes(`[data-volt-part="${ name }"]`)), 'the CSS of the new theme has a rule for every part name');
JS

# A library of the project imports React by itself, in ES module and in CommonJS form.
LIBRARY="$WORK/plugin/node_modules/greeter-widget"
mkdir -p "$LIBRARY"
cat > "$LIBRARY/package.json" <<'JSON'
{ "name": "greeter-widget", "version": "1.0.0", "main": "index.cjs", "module": "index.mjs", "exports": { "import": "./index.mjs", "require": "./index.cjs" } }
JSON
cat > "$LIBRARY/index.mjs" <<'JS'
import { jsx } from 'react/jsx-runtime';
import { useState } from 'react';
import legacy from './legacy.cjs';
export const Widget = () => { const [count] = useState(1); return jsx('b', { title: 'greeter-widget', children: `${ legacy() } ${ count }` }); };
JS
cat > "$LIBRARY/legacy.cjs" <<'JS'
const React = require('react');
module.exports = () => React.version;
JS
cp "$LIBRARY/index.mjs" "$LIBRARY/index.cjs"
cp "$WORK/plugin/src/index.tsx" "$WORK/index.tsx.keep"
printf "import { Widget } from 'greeter-widget';\nconsole.info(Widget);\n" >> "$WORK/plugin/src/index.tsx"
(cd "$WORK/plugin" && npx vite build > /dev/null) || fail "a plugin with a library that imports React does not build"
ENTRY=$(node -e "console.log(require('$WORK/plugin/dist/plugin.json').entry)")
grep -q "greeter-widget" "$WORK/plugin/dist/$ENTRY" || fail "the library is not in the build"
if grep -q "react.dev/errors" "$WORK/plugin/dist/$ENTRY"; then fail "the build has its own copy of React"; fi
echo "OK: a library of the project gets the React of Volt through the stand-ins"
cp "$WORK/index.tsx.keep" "$WORK/plugin/src/index.tsx"

expect_failure() {
  local text=$1 message=$2
  if (cd "$WORK/plugin" && npx vite build > "$WORK/build.log" 2>&1); then fail "the build passed, but $text"; fi
  grep -q "$message" "$WORK/build.log" || { cat "$WORK/build.log"; fail "the build failed without the message for: $text"; }
  echo "OK: the build fails when $text"
  cp "$WORK/index.tsx.keep" "$WORK/plugin/src/index.tsx"
}

printf "import { GetRoomEngine } from '@volt/renderer';\nconsole.info(GetRoomEngine);\n" >> "$WORK/plugin/src/index.tsx"
expect_failure "the project imports Volt code by its own path" "must not bundle Volt or Renderer code"

mkdir -p "$WORK/plugin/node_modules/scheduler"
printf '{ "name": "scheduler", "version": "0.27.0", "main": "index.js" }\n' > "$WORK/plugin/node_modules/scheduler/package.json"
printf 'export const unstable_now = () => Date.now();\n' > "$WORK/plugin/node_modules/scheduler/index.js"
printf "import { unstable_now } from 'scheduler';\nconsole.info(unstable_now());\n" >> "$WORK/plugin/src/index.tsx"
expect_failure "the project would bring a second copy of a library that Volt shares" "would bring its own copy of scheduler"

echo "OK: the packed SDK and its templates work outside the repository ($WORK)."
