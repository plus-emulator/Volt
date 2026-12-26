// `volt-plugin check`: the rules of a plugin or theme project that the type check and the build cannot see.
// Errors stop `npm run build`. Warnings name code that works today but does not follow every theme or can break in an update.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { GENERATED_FILE, syncMessages } from './messages.mjs';

const sdkRoot = import.meta.dirname;
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const contract = name => readJson(join(sdkRoot, 'contract', name));
const sdkPackage = readJson(join(sdkRoot, 'package.json'));

const VAR_REFERENCE = /var\(\s*(--[\w-]+)/g;
const VOLT_CLASS = /\.(?:volt|nitro|habbo)-[\w-]+/;
const IMAGE_TYPES = new Set([ '.png', '.gif', '.jpg', '.jpeg', '.webp', '.svg' ]);
// The same rule as Volt uses when it loads a plugin.
const VALUE_TEXT = /^[^;{}<>\\]{1,200}$/;

/** The edit distance of two names, for "did you mean". */
const distance = (a, b) =>
{
    const row = Array.from({ length: b.length + 1 }, (_, index) => index);

    for(let i = 1; i <= a.length; i++)
    {
        let previous = row[0];

        row[0] = i;

        for(let j = 1; j <= b.length; j++)
        {
            const current = row[j];

            row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
            previous = current;
        }
    }

    return row[b.length];
};

const didYouMean = (name, names) =>
{
    const best = names.map(other => [ other, distance(name, other) ]).sort((a, b) => a[1] - b[1])[0];

    return best && best[1] <= Math.max(2, Math.floor(name.length / 4)) ? ` Did you mean "${ best[0] }"?` : '';
};

const walk = dir => existsSync(dir) ? readdirSync(dir).flatMap(name =>
{
    const path = join(dir, name);

    if(name === 'node_modules' || name === 'dist' || name.startsWith('.')) return [];

    return statSync(path).isDirectory() ? walk(path) : [ path ];
}) : [];

/** The text with every comment turned into spaces, so line numbers stay right. */
const withoutComments = text => text.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '));

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

export const checkProject = async (root, { write = true } = {}) =>
{
    const errors = [];
    const warnings = [];
    const notes = [];
    const at = file => relative(root, file).replaceAll('\\', '/') || '.';
    const kind = existsSync(join(root, 'plugin.json')) ? 'plugin' : existsSync(join(root, 'theme.json')) ? 'theme' : null;

    if(!kind) return { kind, errors: [ 'this folder has no plugin.json or theme.json' ], warnings, notes };

    const hasCode = [ 'src/index.tsx', 'src/index.ts' ].some(file => existsSync(join(root, file)));
    // A project with code keeps its files in public/, which the build copies. A theme without code is the folder as it is deployed.
    const filesRoot = hasCode ? join(root, 'public') : root;
    const manifestFile = join(root, `${ kind }.json`);
    let manifest;

    try
    {
        manifest = readJson(manifestFile);
    }
    catch(error)
    {
        return { kind, errors: [ `${ kind }.json is not valid JSON: ${ error.message }` ], warnings, notes };
    }

    const ids = contract('ids.json');
    const fileExists = (path, what) =>
    {
        if(typeof path !== 'string' || !path || path.includes('..') || path.startsWith('/')) errors.push(`${ what } "${ path }" must be a path inside the folder`);
        else if(!existsSync(join(filesRoot, path))) errors.push(`${ what } ${ at(join(filesRoot, path)) } does not exist`);
    };

    const checkFields = schemaFile =>
    {
        const known = Object.keys(contract(schemaFile).properties);

        for(const field of Object.keys(manifest)) if(!known.includes(field)) errors.push(`${ kind }.json has the unknown field "${ field }".${ didYouMean(field, known) }`);
    };

    const checkId = pattern =>
    {
        if(typeof manifest.id !== 'string' || !new RegExp(pattern).test(manifest.id)) errors.push(`the id "${ manifest.id }" does not fit the rule ${ pattern }`);
        else if(ids.reserved.includes(manifest.id)) errors.push(`the id "${ manifest.id }" is reserved: ${ ids.reserved.join(', ') }`);
    };

    const valueNames = contract('values.json').names;
    const valueGroups = [ ...new Set(valueNames.map(name => /^--[a-z]+-/.exec(name)[0])) ];

    const cssFiles = [ ...walk(join(root, 'src')), ...walk(filesRoot) ].filter(file => file.endsWith('.css'));
    const uniqueCssFiles = [ ...new Set(cssFiles) ];

    // A variable that the project declares in its own CSS is its own business.
    const ownVariables = new Set(uniqueCssFiles.flatMap(file => [ ...readFileSync(file, 'utf8').matchAll(/(--[\w-]+)\s*:/g) ].map(match => match[1])));

    const checkCss = (isKnownValue, extraRule) =>
    {
        for(const file of uniqueCssFiles)
        {
            const text = withoutComments(readFileSync(file, 'utf8'));

            for(const match of text.matchAll(VAR_REFERENCE))
                if(!isKnownValue(match[1]) && !ownVariables.has(match[1])) warnings.push(`${ at(file) }:${ lineOf(text, match.index) }: var(${ match[1] }) is not a value of the contract or of this ${ kind }.${ didYouMean(match[1], valueNames) }`);

            extraRule?.(file, text);
        }
    };

    if(kind === 'plugin')
    {
        checkFields('plugin.schema.json');
        checkId(ids.plugin);

        const config = existsSync(join(root, 'vite.config.mjs')) ? (await import(pathToFileURL(join(root, 'vite.config.mjs')).href)).default : null;
        const serverPart = config?.voltPlugin?.serverPart ?? null;
        const api = /^(\d+)\.(\d+)$/.exec(String(manifest.api));
        const [ sdkMajor, sdkMinor ] = sdkPackage.volt.api.split('.').map(Number);

        if(!api) errors.push(`api must be like "${ sdkPackage.volt.api }", not "${ manifest.api }"`);
        else if(Number(api[1]) !== sdkMajor || Number(api[2]) > sdkMinor) errors.push(`api is ${ manifest.api }, and this SDK has plugin API ${ sdkPackage.volt.api }`);

        if(manifest.entry !== undefined) warnings.push('plugin.json has "entry". The build writes it into dist/plugin.json, so remove it here.');
        if(manifest.photo !== undefined) warnings.push('plugin.json has "photo". The build writes it into dist/plugin.json, so remove it here.');
        if(serverPart && manifest.messages !== undefined) errors.push('plugin.json has "messages". The build takes the number from the messages.json of the server part, so remove it here.');

        for(const file of manifest.styles ?? []) fileExists(file, 'the style file');

        const declared = Object.keys(manifest.values ?? {});

        for(const [ name, value ] of Object.entries(manifest.values ?? {}))
        {
            if(!new RegExp(`^--${ manifest.id }-[a-z0-9-]+$`).test(name)) errors.push(`the value ${ name } must be --${ manifest.id }- and lower-case letters, digits or hyphens`);
            if(typeof value?.default !== 'string' || !VALUE_TEXT.test(value.default)) errors.push(`the value ${ name } needs a "default" of 1 to 200 characters without ; { } < > or \\`);
            if(typeof value?.description !== 'string' || !value.description) errors.push(`the value ${ name } needs a "description": one sentence on where it shows`);
        }

        const textFiles = Object.values(manifest.texts ?? {});

        textFiles.forEach(file => fileExists(file, 'the text file'));

        const englishFile = manifest.texts?.en ?? textFiles[0];
        // Null when the English file is not valid JSON, so its keys are not checked a second time.
        let texts = {};

        for(const file of textFiles.filter(file => typeof file === 'string' && existsSync(join(filesRoot, file))))
        {
            try
            {
                const read = readJson(join(filesRoot, file));

                if(file === englishFile) texts = read;
            }
            catch(error)
            {
                errors.push(`${ at(join(filesRoot, file)) } is not valid JSON: ${ error.message }`);

                if(file === englishFile) texts = null;
            }
        }

        const keyUse = new RegExp(`(?:\\btext\\(\\s*|\\b(?:label|title):\\s*)['"](${ manifest.id }\\.[\\w.-]+)['"]`, 'g');

        for(const file of texts ? walk(join(root, 'src')).filter(file => /\.tsx?$/.test(file) && !file.endsWith('messages.gen.ts')) : [])
        {
            const text = readFileSync(file, 'utf8');

            for(const match of text.matchAll(keyUse))
                if(!Object.hasOwn(texts, match[1])) errors.push(`${ at(file) }:${ lineOf(text, match.index) }: the text key ${ match[1] } is not in ${ englishFile ?? 'a texts file' }.${ didYouMean(match[1], Object.keys(texts)) }`);
        }

        checkCss(name => valueNames.includes(name) || declared.includes(name) || name.startsWith(`--${ manifest.id }-`) || name.startsWith('--tw-'));

        if(serverPart)
        {
            try
            {
                const { changed } = syncMessages(root, serverPart, manifest.id, write);

                if(changed) notes.push(`wrote ${ GENERATED_FILE } from ${ at(serverPart) }`);
            }
            catch(error)
            {
                errors.push(error.message);
            }
        }
        else if(existsSync(join(root, GENERATED_FILE))) warnings.push(`${ GENERATED_FILE } exists, and vite.config.mjs has no serverPart, so nothing keeps it current`);
    }
    else
    {
        checkFields('theme.schema.json');
        checkId(ids.theme);

        const [ major, minor ] = String(manifest.contract).split('.').map(Number);
        const [ sdkMajor, sdkMinor ] = sdkPackage.volt.contract.split('.').map(Number);

        if(!/^\d+\.\d+$/.test(String(manifest.contract))) errors.push(`contract must be like "${ sdkPackage.volt.contract }", not "${ manifest.contract }"`);
        else if(major !== sdkMajor || minor > sdkMinor) errors.push(`contract is ${ manifest.contract }, and this SDK has contract ${ sdkPackage.volt.contract }`);

        if(manifest.tokens !== undefined) warnings.push('"tokens" is the old name of "values". Rename it.');
        if(manifest.tokens !== undefined && manifest.values !== undefined) errors.push('theme.json has "values" and "tokens". Keep only "values".');

        const values = manifest.values ?? manifest.tokens ?? {};

        for(const [ name, value ] of Object.entries(values))
        {
            if(typeof value !== 'string') errors.push(`the value ${ name } must be a text`);

            if(valueNames.includes(name)) continue;

            const group = valueGroups.find(prefix => name.startsWith(prefix));

            if(group) errors.push(`${ name } is not a value of the contract.${ didYouMean(name, valueNames) }`);
            else if(!/^--[a-z][a-z0-9]{2,23}-[a-z0-9-]+$/.test(name)) errors.push(`${ name } is neither a value of the contract nor a plugin value (--<plugin id>-<word>)`);
        }

        const { images } = contract('images.json');

        for(const [ name, image ] of Object.entries(manifest.images ?? {}))
        {
            if(!images[name])
            {
                errors.push(`the image "${ name }" is not in the contract.${ didYouMean(name, Object.keys(images)) }`);
                continue;
            }

            const file = typeof image === 'string' ? image : image?.file;

            fileExists(file, `the image ${ name }`);

            if(typeof file === 'string' && file && !IMAGE_TYPES.has(extname(file).toLowerCase())) errors.push(`the image ${ name } must be PNG, GIF, JPEG, WebP or SVG`);

            const slice = typeof image === 'object' ? image?.slice : undefined;

            if(slice !== undefined && !images[name].slice) errors.push(`the image ${ name } has no border sizes; leave "slice" out`);
            else if(slice !== undefined && !(Array.isArray(slice) && slice.length === 4 && slice.every(size => Number.isInteger(size) && size >= 0))) errors.push(`the image ${ name } needs "slice" as four whole numbers of 0 or more, for example [ 8, 8, 8, 8 ]`);
        }

        for(const file of manifest.styles ?? []) fileExists(file, 'the style file');

        if(manifest.entry !== undefined && !hasCode) errors.push('theme.json has "entry", and the folder has no src/index.tsx');
        if(manifest.entry !== undefined && hasCode) warnings.push('theme.json has "entry". The build writes it into dist/theme.json, so remove it here.');

        const partNames = contract('part-names.json').names;
        const windowNames = contract('windows.json').names;

        checkCss(
            name => valueNames.includes(name) || /^--volt-image-/.test(name) || /^--[a-z][a-z0-9]{2,23}-/.test(name) && !valueGroups.some(prefix => name.startsWith(prefix)),
            (file, text) =>
            {
                text.split('\n').forEach((line, index) =>
                {
                    if(VOLT_CLASS.test(line)) warnings.push(`${ at(file) }:${ index + 1 }: ${ VOLT_CLASS.exec(line)[0] } is a class of Volt and can change in any update. Select [data-volt-part] or [data-volt-window] instead.`);
                });

                for(const match of text.matchAll(/\[data-volt-part=['"]?([\w-]+)/g))
                    if(!partNames.includes(match[1])) warnings.push(`${ at(file) }:${ lineOf(text, match.index) }: "${ match[1] }" is not a part name.${ didYouMean(match[1], partNames) }`);

                for(const match of text.matchAll(/\[data-volt-window=['"]?([\w.-]+)/g))
                    if(!match[1].includes('.') && !windowNames.includes(match[1])) warnings.push(`${ at(file) }:${ lineOf(text, match.index) }: "${ match[1] }" is not a window name.${ didYouMean(match[1], windowNames) }`);
            }
        );
    }

    const built = join(root, 'dist', `${ kind }.json`);

    let builtManifest = null;

    try
    {
        builtManifest = existsSync(built) ? readJson(built) : null;
    }
    catch
    {
        warnings.push(`dist/${ kind }.json is not valid JSON. Build again.`);
    }

    if(builtManifest && Object.hasOwn(builtManifest, '$schema')) warnings.push(`dist/${ kind }.json has "$schema", so an older SDK built it. Build again.`);

    return { kind, errors, warnings, notes };
};
