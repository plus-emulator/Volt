#!/usr/bin/env bash
# Packs the SDK, makes a new plugin and new themes of every level from its templates in a folder outside the repository,
# builds and checks them, and checks the rules of the build:
# - the entry file has a hash in its name and the build writes it into the manifest, without $schema;
# - the Tailwind classes of a theme are in their own CSS file, which the manifest names;
# - a new theme has every value, the images that have a standard file, and the optional images apart;
# - volt-plugin check passes on every new project without a warning, and names a wrong value, image or text key;
# - volt-plugin smoke loads the new plugin and lists what it adds;
# - a client part with a server part gets src/messages.gen.ts and the messages number from messages.json;
# - a library that the project brings gets the React of Volt through the stand-ins;
# - a build fails when it would bring Volt code or a second copy of a library that Volt shares.
# The new projects get vite, TypeScript, Tailwind and the React types from the npm registry.
# The npm cache of the check stays in the work folder.
# Usage: scripts/check-plugin-sdk.sh [work folder outside the repository]
# Without a work folder, the check uses a temporary folder and removes it when the check passes.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
WORK=${1:-$(mktemp -d)}
[ -z "${1:-}" ] && trap '[ $? -eq 0 ] && rm -rf "$WORK"' EXIT
mkdir -p "$WORK" && WORK=$(cd "$WORK" && pwd)
case "$WORK/" in "$ROOT"/*) echo "FAIL: the work folder must be outside the repository"; exit 1 ;; esac
export npm_config_cache="$WORK/npm-cache" npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false

fail() { echo "FAIL: $*"; exit 1; }

rm -rf "$WORK/pack" "$WORK/plugin" "$WORK/theme" "$WORK"/theme1 "$WORK"/theme2 "$WORK"/theme3
mkdir "$WORK/pack"
(cd "$ROOT/packages/plugin-sdk" && npm pack --silent --pack-destination "$WORK/pack" > /dev/null)
SDK=$(ls "$WORK"/pack/*volt-plugin-sdk-*.tgz)
echo "Packed $(basename "$SDK")"

cd "$WORK"
npx --yes --package="$SDK" volt-plugin create plugin greeter --dir plugin --sdk "$SDK" > /dev/null
npx --yes --package="$SDK" volt-plugin create theme dusk --level 4 --dir theme --sdk "$SDK" > /dev/null

for project in plugin theme; do
  (cd "$WORK/$project" && npm install --silent > /dev/null && npm run --silent build > "$WORK/$project.log" 2>&1) || { cat "$WORK/$project.log"; fail "the new $project does not build"; }
  (cd "$WORK/$project" && npx volt-plugin check --strict > /dev/null) || fail "volt-plugin check warns about the new $project"
  echo "OK: the new $project builds and passes volt-plugin check"
done

(cd "$WORK/plugin" && npx volt-plugin smoke > "$WORK/smoke.log") || { cat "$WORK/smoke.log"; fail "volt-plugin smoke fails on the new plugin"; }
grep -q "windows.register greeter.main" "$WORK/smoke.log" && grep -q "toolbar.add greeter.button" "$WORK/smoke.log" || { cat "$WORK/smoke.log"; fail "volt-plugin smoke does not list what the plugin adds"; }
echo "OK: volt-plugin smoke loads the new plugin and lists what it adds"

for level in 1 2 3; do
  npx --yes --package="$SDK" volt-plugin create theme "dusk$level" --level "$level" --dir "theme$level" --sdk "$SDK" > /dev/null
  [ ! -e "$WORK/theme$level/src" ] || fail "a theme of level $level has code"
  (cd "$WORK/theme$level" && npm install --silent > /dev/null && npx volt-plugin check --strict > /dev/null) || fail "the new theme of level $level does not pass volt-plugin check"
  echo "OK: a theme of level $level needs no build and passes volt-plugin check"
done
[ -e "$WORK/theme2/img/optional/window.close.png" ] || fail "a theme of level 2 has no optional images"
[ ! -e "$WORK/theme2/theme.css" ] && [ -e "$WORK/theme3/theme.css" ] || fail "only a theme of level 3 has theme.css"

expect_check_error() {
  local folder=$1 text=$2 message=$3
  if (cd "$folder" && npx volt-plugin check > "$WORK/check.log" 2>&1); then fail "volt-plugin check passed, but $text"; fi
  grep -q "$message" "$WORK/check.log" || { cat "$WORK/check.log"; fail "volt-plugin check failed without the message for: $text"; }
  echo "OK: volt-plugin check fails when $text"
}

cp "$WORK/theme1/theme.json" "$WORK/theme1.keep"
node -e "const f='$WORK/theme1/theme.json';const t=require(f);t.values['--volt-card-radiuss']='4px';require('fs').writeFileSync(f,JSON.stringify(t))"
expect_check_error "$WORK/theme1" "a theme value has a typo" 'Did you mean "--volt-card-radius"'
node -e "const f='$WORK/theme1/theme.json';const t=require(f);delete t.values['--volt-card-radiuss'];t.values['--battlepass-gold']='gold';t.images={'window.close':'img/nope.png'};require('fs').writeFileSync(f,JSON.stringify(t))"
expect_check_error "$WORK/theme1" "an image file is missing" "img/nope.png does not exist"
cp "$WORK/theme1.keep" "$WORK/theme1/theme.json"
cp "$WORK/plugin/src/index.tsx" "$WORK/index.tsx.keep"
printf "export const missing = (volt: { text(key: string): string }) => volt.text('greeter.nope');\n" >> "$WORK/plugin/src/index.tsx"
expect_check_error "$WORK/plugin" "a text key is missing" "greeter.nope is not in texts/en.json"
cp "$WORK/index.tsx.keep" "$WORK/plugin/src/index.tsx"

# A client part of a two-part plugin takes its typed messages and its messages number from the server part.
mkdir -p "$WORK/server"
cat > "$WORK/server/messages.json" <<'JSON'
{ "format": 1, "plugin": "greeter", "messages": 2,
  "toClient": [ { "name": "greeter.state", "type": "State" } ], "fromClient": [],
  "requests": [ { "name": "greeter.wave", "type": "Wave", "answer": "WaveAnswer" } ],
  "types": { "State": { "kind": "record", "fields": [ { "name": "waves", "type": "int" } ] },
             "Wave": { "kind": "record", "fields": [ { "name": "to", "type": "PlayerId" } ] },
             "WaveAnswer": { "kind": "record", "fields": [ { "name": "result", "type": "WaveResult" } ] },
             "WaveResult": { "kind": "enum", "members": [ "Waved", "Away" ] } } }
JSON
cp "$WORK/plugin/vite.config.mjs" "$WORK/vite.config.keep"
cat > "$WORK/plugin/vite.config.mjs" <<'JS'
import { definePluginConfig } from 'volt-plugin-sdk/vite';

export default definePluginConfig({ root: import.meta.dirname, serverPart: '../server/messages.json' });
JS
cat >> "$WORK/plugin/src/index.tsx" <<'TS'
import { messages } from './messages.gen';
export const wave = (volt: import('volt-plugin-sdk').VoltPluginApi) => volt.messages.request(messages.wave, { to: 1 }).then((answer) => answer.result === 'Away');
TS
(cd "$WORK/plugin" && npm run --silent build > "$WORK/twopart.log" 2>&1) || { cat "$WORK/twopart.log"; fail "a client part with a server part does not build"; }
grep -q "wave: request<Wave, WaveAnswer>('greeter.wave')" "$WORK/plugin/src/messages.gen.ts" || fail "src/messages.gen.ts has no typed request"
node -e "const m=require('$WORK/plugin/dist/plugin.json');if(m.messages!==2||'\$schema' in m)process.exit(1)" || fail "dist/plugin.json lacks the messages number of messages.json, or has \$schema"
echo "OK: a client part gets src/messages.gen.ts and the messages number from the server part"
cp "$WORK/vite.config.keep" "$WORK/plugin/vite.config.mjs"
cp "$WORK/index.tsx.keep" "$WORK/plugin/src/index.tsx"
rm -f "$WORK/plugin/src/messages.gen.ts"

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
    check(!('$schema' in manifest), `the built ${ kind } manifest has no $schema`);
    check(css.length === 1, `the ${ kind } manifest names its CSS file ${ css[0] }`);

    if(kind === 'theme') check(/tailwindcss/.test(readFileSync(join(dist, css[0]), 'utf8')) && !/@layer base\{/.test(readFileSync(join(dist, css[0]), 'utf8')), 'the Tailwind file of the theme has no base styles of its own');
}

const pluginCss = readFileSync(join(work, 'plugin/dist', readJson(join(work, 'plugin/dist/plugin.json')).styles.at(-1)), 'utf8');

check(/var\(--greeter-count\)/.test(pluginCss) && !/#[0-9a-f]{3,8}\b/i.test(pluginCss), 'the CSS of the new plugin takes its colour from a theme value');
check(readJson(join(work, 'plugin/dist/plugin.json')).values['--greeter-count'].default === 'var(--habbo-select)', 'the new plugin declares its theme value');

const theme = readJson(join(work, 'theme/dist/theme.json'));
const values = contract('values.json');
const { images, drawnWhenGiven } = contract('images.json');
const standardImages = readdirSync(join(work, 'theme/node_modules/volt-plugin-sdk/standard-images')).map(file => file.replace(/\.[a-z]+$/, ''));
const themeCss = readFileSync(join(work, 'theme/dist/theme.css'), 'utf8');

check(values.names.every(name => theme.values[name] === values.standard[name]), `the new theme has all ${ values.names.length } values with their standard value`);
check(Object.keys(images).filter(name => standardImages.includes(name) && !drawnWhenGiven.includes(name)).every(name => theme.images[name]), `the new theme has the ${ Object.keys(theme.images).length } images that have a standard file`);
check(drawnWhenGiven.every(name => !theme.images[name]), 'the new theme keeps the optional images out of theme.json');
check(/data-volt-window/.test(themeCss), 'the CSS of the new theme shows how to select one window');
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

echo "OK: the packed SDK and its templates work outside the repository."
