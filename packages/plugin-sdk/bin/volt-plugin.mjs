#!/usr/bin/env node
// The command of the SDK for authors of Volt plugins and themes.
//   volt-plugin create plugin <id> [--dir <folder>] [--sdk <npm spec or path to the packed SDK>]
//   volt-plugin create theme <id> [--dir <folder>] [--sdk <npm spec or path to the packed SDK>]
//   volt-plugin dev [--port <port>]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const sdkRoot = resolve(import.meta.dirname, '..');
const sdkPackage = JSON.parse(readFileSync(join(sdkRoot, 'package.json'), 'utf8'));
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));

const ID_PATTERN = /^[a-z][a-z0-9]{2,23}$/;
const THEME_ID_PATTERN = /^(?=.{3,24}$)[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const RESERVED_IDS = [ 'core', 'volt' ];
const DEV_PORT = 5590;

const fail = message =>
{
    console.error(`volt-plugin: ${ message }`);
    process.exit(1);
};

const option = (args, name, fallback) =>
{
    const index = args.indexOf(name);

    if(index === -1) return fallback;
    if(!args[index + 1]) fail(`${ name } needs a value`);

    return args.splice(index, 2)[1];
};

const replaceInFiles = (folder, values) =>
{
    for(const name of readdirSync(folder))
    {
        const file = join(folder, name);

        if(statSync(file).isDirectory()) replaceInFiles(file, values);
        else if(/\.(json|tsx?|css|md|mjs)$|^gitignore$/.test(name))
        {
            const text = readFileSync(file, 'utf8');
            const changed = Object.entries(values).reduce((result, [ key, value ]) => result.replaceAll(`__${ key }__`, value), text);

            if(changed !== text) writeFileSync(file, changed);
        }
    }
};

/** Every name of the contract with its standard value: the values, the images that have a standard file, and the part names. */
const writeThemeContract = (folder, id, name) =>
{
    const values = readJson(join(sdkRoot, 'contract/values.json'));
    const { images, drawnWhenGiven } = readJson(join(sdkRoot, 'contract/images.json'));
    const partNames = readJson(join(sdkRoot, 'contract/part-names.json')).names;
    const { parts, places } = readJson(join(sdkRoot, 'contract/parts.json'));
    const imageFiles = new Map(readdirSync(join(sdkRoot, 'standard-images')).map(file => [ file.slice(0, -extname(file).length), file ]));
    const themeImages = {};

    mkdirSync(join(folder, 'public/img'), { recursive: true });

    for(const imageName of Object.keys(images))
    {
        const file = imageFiles.get(imageName);

        if(!file || drawnWhenGiven.includes(imageName)) continue;

        cpSync(join(sdkRoot, 'standard-images', file), join(folder, 'public/img', file));
        themeImages[imageName] = images[imageName].slice ? { file: `img/${ file }`, slice: images[imageName].slice } : `img/${ file }`;
    }

    const manifest = {
        $schema: './node_modules/volt-plugin-sdk/contract/theme.schema.json',
        id,
        name,
        version: '1.0.0',
        authors: [],
        contract: values.version,
        tokens: values.standard,
        images: themeImages,
        styles: [ 'theme.css' ]
    };

    writeFileSync(join(folder, 'theme.json'), `${ JSON.stringify(manifest, null, 4) }\n`);
    writeFileSync(join(folder, 'public/theme.css'), [
        `/* Level 3: free CSS of the theme ${ id }. It loads outside every CSS layer, so a normal rule here wins over the CSS of Volt and of plugins. */`,
        '/* Select the public part names below, not the classes of Volt. The classes of Volt can change in any update. */',
        '/* To win over a rule of Volt with !important, write your rule with !important inside @layer volt-theme-force { ... }. */',
        '',
        ...partNames.map(partName => `[data-volt-part="${ partName }"] {\n}\n`)
    ].join('\n'));

    const index = join(folder, 'src/index.tsx');

    writeFileSync(index, readFileSync(index, 'utf8')
        .replace('__PARTS__', parts.map(part => ` *   ${ part }`).join('\n'))
        .replace('__PLACES__', places.map(place => ` *   ${ place }`).join('\n')));
};

const create = args =>
{
    const kind = args.shift();
    const id = args.shift();
    const folder = resolve(option(args, '--dir', id ?? ''));
    const sdkOption = option(args, '--sdk', `^${ sdkPackage.version }`);
    // A path to a packed SDK becomes an absolute file address, so npm finds it from the project folder.
    const sdk = sdkOption.endsWith('.tgz') && existsSync(sdkOption.replace(/^file:/, '')) ? `file:${ resolve(sdkOption.replace(/^file:/, '')) }` : sdkOption;

    if(kind !== 'plugin' && kind !== 'theme') fail('use: volt-plugin create plugin <id>, or volt-plugin create theme <id>');
    if(kind === 'theme' ? !THEME_ID_PATTERN.test(id ?? '') : !ID_PATTERN.test(id ?? '')) fail(`"${ id ?? '' }" is not a valid id: 3 to 24 lower-case letters and digits${ kind === 'theme' ? ' (a theme may join words with a hyphen)' : '' }, the first one a letter, not "core" or "volt"`);
    if(RESERVED_IDS.includes(id)) fail(`"${ id }" is a reserved id`);
    if(args.length) fail(`unknown option ${ args[0] }`);
    if(existsSync(folder) && readdirSync(folder).length) fail(`the folder ${ folder } is not empty`);

    const name = id[0].toUpperCase() + id.slice(1);

    cpSync(join(sdkRoot, 'templates', kind), folder, { recursive: true });
    renameSync(join(folder, 'gitignore'), join(folder, '.gitignore'));
    replaceInFiles(folder, { ID: id, NAME: name, SDK: sdk, API: sdkPackage.volt.api, CONTRACT: sdkPackage.volt.contract });

    if(kind === 'theme') writeThemeContract(folder, id, name);

    console.log(`Made the ${ kind } ${ id } in ${ folder }, for plugin API ${ sdkPackage.volt.api } and Volt ${ sdkPackage.volt.voltVersion }.`);
    console.log('Next steps:');
    console.log(`  cd ${ folder }`);
    console.log('  npm install');
    console.log('  npm run build');
};

const CONTENT_TYPES = {
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.woff2': 'font/woff2'
};

/** Builds the project again on each change, and serves the build to Volt with a build number that Volt watches. */
const dev = async args =>
{
    const port = Number(option(args, '--port', String(DEV_PORT)));
    const root = process.cwd();
    const kind = existsSync(join(root, 'plugin.json')) ? 'plugin' : existsSync(join(root, 'theme.json')) ? 'theme' : null;

    if(args.length) fail(`unknown option ${ args[0] }`);
    if(!kind) fail('start it in the folder of a plugin or theme project, with plugin.json or theme.json');
    if(!Number.isInteger(port) || port < 1 || port > 65535) fail('--port needs a port number');

    const { id } = readJson(join(root, `${ kind }.json`));
    const out = join(root, 'dist');
    let build = 0;

    const server = createServer((request, response) =>
    {
        response.setHeader('Access-Control-Allow-Origin', '*');
        response.setHeader('Access-Control-Allow-Private-Network', 'true');
        response.setHeader('Cache-Control', 'no-store');

        if(request.method === 'OPTIONS')
        {
            response.writeHead(204, { 'Access-Control-Allow-Headers': '*' }).end();
            return;
        }

        const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);

        if(path === '/volt-dev.json')
        {
            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ kind, id, build }));
            return;
        }

        const file = normalize(join(out, path));

        if(!file.startsWith(out + sep) || !existsSync(file) || !statSync(file).isFile())
        {
            response.writeHead(404).end();
            return;
        }

        response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' }).end(readFileSync(file));
    });

    rmSync(out, { recursive: true, force: true });

    const { build: viteBuild } = await import('vite');
    const watcher = await viteBuild({ root, configFile: join(root, 'vite.config.mjs'), build: { watch: {}, emptyOutDir: false } });

    watcher.on('event', event =>
    {
        if(event.code === 'END')
        {
            build++;
            console.log(`${ new Date().toLocaleTimeString() } build ${ build } is ready. Volt starts the ${ kind } again.`);
        }
        else if(event.code === 'ERROR') console.error(`${ new Date().toLocaleTimeString() } the build failed. Volt keeps the last build.\n${ event.error?.message ?? event.error }`);

        event.result?.close?.();
    });

    server.listen(port, '127.0.0.1', () =>
    {
        console.log(`Development mode for the ${ kind } ${ id }. Set this in ui-config.json of your test hotel, then load the hotel page:`);
        console.log(`  "plugins.dev": "http://127.0.0.1:${ port }/"`);
    });
};

const [ command, ...args ] = process.argv.slice(2);

if(command === 'create') create(args);
else if(command === 'dev') await dev(args);
else fail('use: volt-plugin create plugin <id>, volt-plugin create theme <id>, or volt-plugin dev');
