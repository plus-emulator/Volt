// Builds the SDK: the stand-ins, the types of the open access, a check of the contract lists, and a type check of the
// example plugins and themes against the SDK alone (no Volt or Renderer source on their paths).
// Usage: node packages/plugin-sdk/scripts/build.mjs
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const sdkRoot = resolve(import.meta.dirname, '..');
const voltRoot = resolve(sdkRoot, '../..');
const run = (command, args) => execFileSync(command, args, { cwd: voltRoot, stdio: 'inherit' });

run(process.execPath, [ join(sdkRoot, 'scripts/generate-standins.mjs') ]);
run(process.execPath, [ join(sdkRoot, 'scripts/generate-types.mjs') ]);
run(process.execPath, [ join(sdkRoot, 'scripts/generate-contract.mjs'), '--check' ]);

for(const folder of [ 'examples/plugins', 'examples/themes' ])
{
    run(join(voltRoot, 'node_modules/.bin/tsgo'), [ '-p', join(voltRoot, folder, 'tsconfig.json') ]);
    console.log(`${ folder } type-check against the SDK`);
}
