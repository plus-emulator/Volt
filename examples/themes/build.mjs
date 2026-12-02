// Builds the example themes, each into <themes-folder>/<id>/. A theme without code (no src/index.tsx) is copied:
// its theme.json and the files of its public/ folder.
// Usage: node examples/themes/build.mjs [themes-folder]   (default: examples/themes/dist)
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { defineThemeConfig } from '../../packages/plugin-sdk/vite.mjs';

const examples = import.meta.dirname;
const out = resolve(process.argv[2] ?? join(examples, 'dist'));

execFileSync(process.execPath, [ join(examples, '../../packages/plugin-sdk/scripts/generate-standins.mjs') ], { stdio: 'inherit' });

for(const id of readdirSync(examples).filter(name => existsSync(join(examples, name, 'theme.json'))))
{
    if(existsSync(join(examples, id, 'src/index.tsx'))) await build(defineThemeConfig({ root: join(examples, id), outDir: join(out, id) }));
    else
    {
        rmSync(join(out, id), { recursive: true, force: true });
        mkdirSync(join(out, id), { recursive: true });
        cpSync(join(examples, id, 'theme.json'), join(out, id, 'theme.json'));

        if(existsSync(join(examples, id, 'public'))) cpSync(join(examples, id, 'public'), join(out, id), { recursive: true });
    }

    console.log(`Built ${ id } into ${ join(out, id) }`);
}
