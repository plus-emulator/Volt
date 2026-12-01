// Builds the example plugins, each into <plugins-folder>/<id>/.
// Usage: node examples/plugins/build.mjs [plugins-folder]   (default: examples/plugins/dist)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { definePluginConfig } from '../../packages/plugin-sdk/vite.mjs';

const examples = import.meta.dirname;
const out = resolve(process.argv[2] ?? join(examples, 'dist'));

execFileSync(process.execPath, [ join(examples, '../../packages/plugin-sdk/scripts/generate-standins.mjs') ], { stdio: 'inherit' });

for(const id of readdirSync(examples).filter(name => existsSync(join(examples, name, 'plugin.json'))))
{
    await build(definePluginConfig({ root: join(examples, id), outDir: join(out, id) }));
    console.log(`Built ${ id } into ${ join(out, id) }`);
}
