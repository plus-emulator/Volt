#!/usr/bin/env node
// The command of the SDK for authors of Volt plugins and themes.
//   volt-plugin create plugin <id> [--dir <folder>] [--sdk <npm spec or path to the packed SDK>]
//   volt-plugin create theme <id> [--level 1|2|3|4] [--dir <folder>] [--sdk <npm spec or path to the packed SDK>]
//   volt-plugin check [--no-write] [--strict]
//   volt-plugin smoke
//   volt-plugin skills install [--dir <folder>]
//   volt-plugin dev [--port <port>]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, relative, resolve, sep } from 'node:path';

const sdkRoot = resolve(import.meta.dirname, '..');
const sdkPackage = JSON.parse(readFileSync(join(sdkRoot, 'package.json'), 'utf8'));
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const ids = readJson(join(sdkRoot, 'contract/ids.json'));
const DEV_PORT = 5590;
const USAGE = [
    'use one of:',
    '  volt-plugin create plugin <id>',
    '  volt-plugin create theme <id> [--level 1|2|3|4]   1 values, 2 images, 3 CSS (the default), 4 code',
    '  volt-plugin check [--no-write] [--strict]',
    '  volt-plugin smoke',
    '  volt-plugin skills install [--dir <folder>]',
    '  volt-plugin dev [--port <port>]'
].join('\n');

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

const flag = (args, name) =>
{
    const index = args.indexOf(name);

    if(index !== -1) args.splice(index, 1);

    return index !== -1;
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

const writeJson = (file, value) => writeFileSync(file, `${ JSON.stringify(value, null, 4) }\n`);

// A new theme of level 1 starts with the values that change most of the look. The contract page lists the others.
const FIRST_VALUE_GROUPS = [ 'Shared colours', 'Windows', 'Toolbar and bars' ];

const THEME_LEVELS = {
    1: 'values: theme.json only',
    2: 'values and images',
    3: 'values, images and CSS',
    4: 'values, images, CSS and code'
};

/**
 * The files of a new theme for its level. A theme without code is the folder as it is deployed. A theme with code keeps its files
 * in public/, which the build copies into dist/.
 */
const writeTheme = (folder, id, name, level, sdk) =>
{
    const values = readJson(join(sdkRoot, 'contract/values.json'));
    const { images, drawnWhenGiven } = readJson(join(sdkRoot, 'contract/images.json'));
    const { parts, places } = readJson(join(sdkRoot, 'contract/parts.json'));
    const files = level === 4 ? join(folder, 'public') : folder;
    const imageFiles = new Map(readdirSync(join(sdkRoot, 'standard-images')).map(file => [ file.slice(0, -extname(file).length), file ]));
    const themeImages = {};
    const firstValues = values.groups.filter(group => FIRST_VALUE_GROUPS.includes(group.title)).flatMap(group => group.names);

    mkdirSync(files, { recursive: true });

    if(level >= 2)
    {
        mkdirSync(join(files, 'img/optional'), { recursive: true });

        for(const imageName of Object.keys(images))
        {
            const file = imageFiles.get(imageName);

            if(!file) continue;

            // Volt draws these in more places once a theme gives them, so the new theme keeps them out of theme.json.
            if(drawnWhenGiven.includes(imageName))
            {
                cpSync(join(sdkRoot, 'standard-images', file), join(files, 'img/optional', file));
                continue;
            }

            cpSync(join(sdkRoot, 'standard-images', file), join(files, 'img', file));
            themeImages[imageName] = images[imageName].slice ? { file: `img/${ file }`, slice: images[imageName].slice } : `img/${ file }`;
        }
    }

    writeJson(join(folder, 'theme.json'), {
        $schema: './node_modules/volt-plugin-sdk/contract/theme.schema.json',
        id,
        name,
        version: '1.0.0',
        authors: [],
        contract: values.version,
        values: Object.fromEntries((level === 1 ? firstValues : values.names).map(valueName => [ valueName, values.standard[valueName] ])),
        ...(level >= 2 ? { images: themeImages } : {}),
        ...(level >= 3 ? { styles: [ 'theme.css' ] } : {})
    });

    if(level >= 3)
        writeFileSync(join(files, 'theme.css'), [
            `/* Level 3: free CSS of the theme ${ id }. It loads outside every CSS layer, so a normal rule here wins over the CSS of Volt and of plugins. */`,
            '/* Select the public names [data-volt-part="..."] and [data-volt-window="..."], not the classes of Volt. The classes can change in any update. */',
            '/* The contract page lists every part name and window name. To win over a rule of Volt with !important, write your rule with !important inside @layer volt-theme-force { ... }. */',
            '',
            '[data-volt-window="navigator"] [data-volt-part="window-header"] {',
            '}',
            ''
        ].join('\n'));

    if(level === 4)
    {
        const index = join(folder, 'src/index.tsx');

        writeFileSync(index, readFileSync(index, 'utf8')
            .replace('__PARTS__', parts.map(part => ` *   ${ part }`).join('\n'))
            .replace('__PLACES__', places.map(place => ` *   ${ place }`).join('\n')));
        return;
    }

    writeJson(join(folder, 'package.json'), {
        name: `volt-theme-${ id }`,
        version: '1.0.0',
        private: true,
        type: 'module',
        scripts: { check: 'volt-plugin check', dev: 'volt-plugin dev' },
        devDependencies: { 'volt-plugin-sdk': sdk }
    });
    writeFileSync(join(folder, '.gitignore'), 'node_modules/\n');
    writeFileSync(join(folder, 'README.md'), [
        `# ${ name }`,
        '',
        `A theme for the Volt web client, made for contract ${ values.version }. It has level ${ level }: ${ THEME_LEVELS[level] }. It needs no build.`,
        '',
        '- `theme.json` sets theme values in `values`. The contract page lists every value with the place where it shows. Remove what you do not change.',
        ...(level >= 2 ? [ '- `img/` has the standard images: change a file and keep its size. PNG, GIF, JPEG, WebP and SVG work. `img/optional/` has the images that Volt also draws in more places once a theme gives them; add one to `images` to use it.' ] : []),
        ...(level >= 3 ? [ '- `theme.css` is free CSS. Select `[data-volt-part="..."]` and `[data-volt-window="..."]`, not the classes of Volt.' ] : []),
        '- `npm install`, then `npm run check`, checks the names and the files.',
        '- `npm run dev` serves this folder to a test hotel, and Volt loads the theme again after each saved change. The page "Development mode" of the docs has the steps.',
        `- Copy \`theme.json\`${ level >= 2 ? ', `img/`' : '' }${ level >= 3 ? ' and `theme.css`' : '' } into the folder \`themes/${ id }/\` of Volt. The hotel lists the theme in \`theme.choices\` of \`ui-config.json\`.`,
        '- For theme code, make a new theme with `--level 4`.',
        ''
    ].join('\n'));
};

const create = args =>
{
    const kind = args.shift();
    const id = args.shift();
    const folder = resolve(option(args, '--dir', id ?? ''));
    // Plugin code imports "volt-plugin-sdk", so the project installs the published package under that name.
    const sdkOption = option(args, '--sdk', `npm:${ sdkPackage.name }@^${ sdkPackage.version }`);
    const level = Number(option(args, '--level', '3'));
    // A path to a packed SDK becomes an absolute file address, so npm finds it from the project folder.
    const sdk = sdkOption.endsWith('.tgz') && existsSync(sdkOption.replace(/^file:/, '')) ? `file:${ resolve(sdkOption.replace(/^file:/, '')) }` : sdkOption;

    if(kind !== 'plugin' && kind !== 'theme') fail(USAGE);
    if(!new RegExp(kind === 'theme' ? ids.theme : ids.plugin).test(id ?? '')) fail(`"${ id ?? '' }" is not a valid id: 3 to 24 lower-case letters and digits${ kind === 'theme' ? ' (a theme may join words with a hyphen)' : '' }, the first one a letter`);
    if(ids.reserved.includes(id)) fail(`"${ id }" is a reserved id: ${ ids.reserved.join(', ') }`);
    if(kind === 'theme' && !THEME_LEVELS[level]) fail('--level is 1 (values), 2 (images), 3 (CSS) or 4 (code)');
    if(args.length) fail(`unknown option ${ args[0] }`);
    if(existsSync(folder) && readdirSync(folder).length) fail(`the folder ${ folder } is not empty`);

    const name = id[0].toUpperCase() + id.slice(1);

    if(kind === 'plugin' || level === 4)
    {
        cpSync(join(sdkRoot, 'templates', kind), folder, { recursive: true });
        renameSync(join(folder, 'gitignore'), join(folder, '.gitignore'));
        replaceInFiles(folder, { ID: id, NAME: name, SDK: sdk, API: sdkPackage.volt.api, CONTRACT: sdkPackage.volt.contract });
    }

    if(kind === 'theme') writeTheme(folder, id, name, level, sdk);

    console.log(`Made the ${ kind } ${ id }${ kind === 'theme' ? ` (level ${ level }: ${ THEME_LEVELS[level] })` : '' } in ${ folder }, for plugin API ${ sdkPackage.volt.api } and Volt ${ sdkPackage.volt.voltVersion }.`);
    console.log('Next steps:');
    console.log(`  cd ${ folder }`);
    console.log('  npm install');
    console.log(kind === 'theme' && level < 4 ? '  npm run check' : '  npm run build');
};

const check = async args =>
{
    const write = !flag(args, '--no-write');
    const strict = flag(args, '--strict');

    if(args.length) fail(`unknown option ${ args[0] }`);

    const { checkProject } = await import('../check.mjs');
    const { kind, errors, warnings, notes } = await checkProject(process.cwd(), { write });

    notes.forEach(note => console.log(`volt-plugin check: ${ note }`));
    warnings.forEach(warning => console.warn(`volt-plugin check: warning: ${ warning }`));
    errors.forEach(error => console.error(`volt-plugin check: error: ${ error }`));

    if(errors.length || (strict && warnings.length)) process.exit(1);

    console.log(warnings.length ? `volt-plugin check: the ${ kind } passes with ${ warnings.length } warning${ warnings.length === 1 ? '' : 's' }` : 'OK');
};

const smoke = async args =>
{
    if(args.length) fail(`unknown option ${ args[0] }`);

    const { smokeProject } = await import('../smoke.mjs');

    try
    {
        const { kind, id, added, note } = await smokeProject(process.cwd());

        console.log(note ? `The ${ kind } ${ id }: ${ note }.` : `The ${ kind } ${ id } loaded and activate ran. It added:`);
        added.forEach(entry => console.log(`  ${ entry }`));
        console.log('OK');
    }
    catch(error)
    {
        fail(`smoke failed:\n${ error?.message ?? error }`);
    }
};

/** Copies the agent skills of this SDK release side by side, so links between them work. */
const skills = args =>
{
    const action = args.shift();
    const target = resolve(option(args, '--dir', 'skills'));
    const source = join(sdkRoot, 'skills');

    if(action !== 'install') fail('use: volt-plugin skills install [--dir <folder>]');
    if(args.length) fail(`unknown option ${ args[0] }`);
    if(!existsSync(source) || !readdirSync(source).length) fail(`this SDK ${ sdkPackage.version } has no skills. A newer release has them.`);

    for(const skill of readdirSync(source))
    {
        rmSync(join(target, skill), { recursive: true, force: true });
        cpSync(join(source, skill), join(target, skill), { recursive: true });
        console.log(`Installed the skill ${ skill } in ${ join(target, skill) }`);
    }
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

/** node_modules and dot files are not part of a theme, so the development server neither gives nor watches them. */
const isHidden = path => path.split(/[\\/]/).some(part => part === 'node_modules' || part.startsWith('.'));

/**
 * Builds the project again on each change, and serves the build to Volt with a build number that Volt watches.
 * A theme without code needs no build, so the folder itself is served and each saved file counts as a new build.
 */
const dev = async args =>
{
    const port = Number(option(args, '--port', String(DEV_PORT)));
    const root = process.cwd();
    const kind = existsSync(join(root, 'plugin.json')) ? 'plugin' : existsSync(join(root, 'theme.json')) ? 'theme' : null;

    if(args.length) fail(`unknown option ${ args[0] }`);
    if(!kind) fail('start it in the folder of a plugin or theme project, with plugin.json or theme.json');
    if(!Number.isInteger(port) || port < 1 || port > 65535) fail('--port needs a port number');

    const { id } = readJson(join(root, `${ kind }.json`));
    const hasCode = [ 'src/index.tsx', 'src/index.ts' ].some(file => existsSync(join(root, file)));
    const out = hasCode ? join(root, 'dist') : root;
    let build = 0;

    if(hasCode && !existsSync(join(root, 'vite.config.mjs'))) fail('this project has code and no vite.config.mjs to build it');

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

        let path;

        try
        {
            path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        }
        catch
        {
            response.writeHead(400).end();
            return;
        }

        if(path === '/volt-dev.json')
        {
            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ kind, id, build }));
            return;
        }

        const file = normalize(join(out, path));

        if(!file.startsWith(out + sep) || isHidden(relative(out, file)) || !existsSync(file) || !statSync(file).isFile())
        {
            response.writeHead(404).end();
            return;
        }

        response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' }).end(readFileSync(file));
    });

    const ready = () =>
    {
        build++;
        console.log(`${ new Date().toLocaleTimeString() } build ${ build } is ready. Volt starts the ${ kind } again.`);
    };

    if(hasCode)
    {
        rmSync(out, { recursive: true, force: true });

        const { build: viteBuild } = await import('vite');
        const watcher = await viteBuild({ root, configFile: join(root, 'vite.config.mjs'), build: { watch: {}, emptyOutDir: false } });
        let hasFailed = false;

        // A failed build also ends with END, so only a build without ERROR is new.
        watcher.on('event', event =>
        {
            if(event.code === 'START') hasFailed = false;
            else if(event.code === 'END' && !hasFailed) ready();
            else if(event.code === 'ERROR')
            {
                hasFailed = true;
                console.error(`${ new Date().toLocaleTimeString() } the build failed. Volt keeps the last build.\n${ event.error?.message ?? event.error }`);
            }

            event.result?.close?.();
        });
    }
    else
    {
        let timer;

        // An editor often writes a file in more than one step, so changes close together count once.
        watch(root, { recursive: true }, (_, name) =>
        {
            if(name && isHidden(name)) return;

            clearTimeout(timer);
            timer = setTimeout(ready, 200);
        });
    }

    server.listen(port, '127.0.0.1', () =>
    {
        console.log(`Development mode for the ${ kind } ${ id }. Set this in ui-config.json of your test hotel, then load the hotel page:`);
        console.log(`  "plugins.dev": "http://127.0.0.1:${ port }/"`);
    });
};

const [ command, ...args ] = process.argv.slice(2);

if(command === 'create') create(args);
else if(command === 'check') await check(args);
else if(command === 'smoke') await smoke(args);
else if(command === 'skills') skills(args);
else if(command === 'dev') await dev(args);
else fail(USAGE);
