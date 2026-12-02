// Builds the example themes, each into <themes-folder>/<id>/.
// Usage: node examples/themes/build.mjs [themes-folder]   (default: examples/themes/dist)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { defineThemeConfig } from '../../packages/plugin-sdk/vite.mjs';

const examples = import.meta.dirname;
const out = resolve(process.argv[2] ?? join(examples, 'dist'));

execFileSync(process.execPath, [ join(examples, '../../packages/plugin-sdk/scripts/generate-standins.mjs') ], { stdio: 'inherit' });

for(const id of readdirSync(examples).filter(name => existsSync(join(examples, name, 'theme.json'))))
{
    await build(defineThemeConfig({ root: join(examples, id), outDir: join(out, id) }));
    console.log(`Built ${ id } into ${ join(out, id) }`);
}
