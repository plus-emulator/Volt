// Builds the SDK: the stand-ins, the types of the open access, a check of the contract lists, the standard images,
// the version, and a type check of the example plugins and themes against the SDK alone (no Volt or Renderer source on their paths).
// The version is <API major>.<API minor>.<Volt version as one number>, so 1.2.30501 is plugin API 1.2 from Volt 3.5.1.
// Usage: node packages/plugin-sdk/scripts/build.mjs
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { standardImageFiles } from './generate-contract.mjs';

const sdkRoot = resolve(import.meta.dirname, '..');
const voltRoot = resolve(sdkRoot, '../..');
const run = (command, args) => execFileSync(command, args, { cwd: voltRoot, stdio: 'inherit' });
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));

run(process.execPath, [ join(sdkRoot, 'scripts/generate-standins.mjs') ]);
run(process.execPath, [ join(sdkRoot, 'scripts/generate-types.mjs') ]);
run(process.execPath, [ join(sdkRoot, 'scripts/generate-contract.mjs'), '--check' ]);

const imagesDir = join(sdkRoot, 'standard-images');

rmSync(imagesDir, { recursive: true, force: true });
mkdirSync(imagesDir);

for(const [ name, file ] of Object.entries(await standardImageFiles())) copyFileSync(file, join(imagesDir, `${ name }${ extname(file) }`));

const api = /const API_VERSION = \{ major: (\d+), minor: (\d+) \}/.exec(readFileSync(join(voltRoot, 'src/plugins/startPlugins.ts'), 'utf8'));
const voltVersion = readJson(join(voltRoot, 'package.json')).version;
const [ major, minor, patch ] = voltVersion.split('.').map(Number);

if(!api) throw new Error('src/plugins/startPlugins.ts has no API_VERSION');
if(!(minor < 100 && patch < 100)) throw new Error(`The Volt version ${ voltVersion } does not fit into the SDK version`);

const packageFile = join(sdkRoot, 'package.json');
const sdkPackage = readJson(packageFile);
const version = `${ api[1] }.${ api[2] }.${ major * 10000 + minor * 100 + patch }`;
const volt = { api: `${ api[1] }.${ api[2] }`, voltVersion, contract: readJson(join(sdkRoot, 'contract/parts.json')).version };

if(sdkPackage.version !== version || JSON.stringify(sdkPackage.volt) !== JSON.stringify(volt))
{
    writeFileSync(packageFile, `${ JSON.stringify({ ...sdkPackage, version, volt }, null, 4) }\n`);
    console.log(`The SDK version is now ${ version }`);
}

for(const folder of [ 'examples/plugins', 'examples/themes' ])
{
    run(join(voltRoot, 'node_modules/.bin/tsgo'), [ '-p', join(voltRoot, folder, 'tsconfig.json') ]);
    console.log(`${ folder } type-check against the SDK`);
}
