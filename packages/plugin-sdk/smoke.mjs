// `volt-plugin smoke`: loads the build in dist/ with a stand-in `volt` object, runs `activate`, and lists what the plugin or theme
// added. It fails when the build does not load, `activate` throws, an id is not the plugin's own, or a message name is not in the
// messages.json of the server part. It checks the build, not the behaviour: nothing draws and no hotel answers.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readMessages } from './messages.mjs';

const ACTIVATE_TIME_LIMIT_MS = 5_000;

/** A value that can be called, built and read at any depth, so shared modules that the build reaches for exist. */
const anything = () =>
{
    const target = function () {};

    return new Proxy(target, {
        get: (_, key) => (key === Symbol.toPrimitive ? () => '' : key === 'then' ? undefined : anything()),
        apply: () => anything(),
        construct: () => anything()
    });
};

/** The stand-in modules that Volt shares with a build at run time. */
const installSharedModules = () =>
{
    globalThis.__voltSharedModules = new Proxy({}, { get: () => anything() });
};

const contractOf = async root =>
{
    const configFile = join(root, 'vite.config.mjs');
    const config = existsSync(configFile) ? (await import(pathToFileURL(configFile).href)).default : null;

    return config?.voltPlugin?.serverPart ?? null;
};

export const smokeProject = async root =>
{
    const kind = existsSync(join(root, 'dist/plugin.json')) ? 'plugin' : existsSync(join(root, 'dist/theme.json')) ? 'theme' : null;

    if(!kind) throw new Error('dist/ has no plugin.json or theme.json. Run npm run build first.');

    const manifest = JSON.parse(readFileSync(join(root, 'dist', `${ kind }.json`), 'utf8'));

    if(!manifest.entry) return { kind, id: manifest.id, added: [], note: `the ${ kind } has no code, so there is nothing to run` };

    const added = [];
    const problems = [];
    const own = (id, what, separator = '.') =>
    {
        if(kind === 'plugin' && (typeof id !== 'string' || !id.startsWith(`${ manifest.id }${ separator }`))) problems.push(`${ what } "${ id }" does not start with "${ manifest.id }${ separator }"`);
    };

    const serverPart = kind === 'plugin' ? await contractOf(root) : null;
    const contract = serverPart ? readMessages(serverPart, manifest.id) : null;
    const knownMessages = contract ? new Map([ ...contract.toClient.map(m => [ m.name, 'toClient' ]), ...contract.fromClient.map(m => [ m.name, 'fromClient' ]), ...contract.requests.map(m => [ m.name, 'request' ]) ]) : null;

    const message = (value, kindWanted, call) =>
    {
        const name = typeof value === 'string' ? value : value?.name;

        if(typeof value === 'string') problems.push(`${ call } uses the text name "${ name }"; use the typed name from src/messages.gen.ts`);
        else if(value?.kind !== kindWanted) problems.push(`${ call } needs a ${ kindWanted }() name, not ${ value?.kind ?? typeof value }`);

        if(knownMessages && knownMessages.get(name) !== kindWanted) problems.push(`${ call }: "${ name }" is not a ${ kindWanted } message of ${ serverPart }`);

        added.push(`${ call } ${ name }`);
    };

    // Calls that read a saved or configured value. Nothing is saved here, so they give the fallback, as Volt does on a first start.
    const reads = {
        'storage.get': args => args[1],
        'storage.set': () => true,
        'storage.keys': () => [],
        'settings.get': args => args[1],
        'settings.set': () => true,
        'settings.use': args => args[1],
        'state.config': args => args[1]
    };

    // A recording stand-in: every call is listed by its path, and the calls that add something check their id.
    const record = path => new Proxy(function () {}, {
        get: (_, key) => (key === Symbol.toPrimitive ? () => '' : typeof key === 'symbol' || key === 'then' ? undefined : record(`${ path }.${ key }`)),
        apply: (_, __, args) =>
        {
            if(Object.hasOwn(reads, path)) return reads[path](args);

            const [ first ] = args;
            const id = typeof first === 'object' && first !== null ? first.id : first;

            if(path === 'styles.add')
            {
                added.push(path);

                return record(`${ path }()`);
            }

            // A link is a path, such as `battlepass/open`, so it starts with the id and a slash.
            if(/\.(add|register|registerEditor|addTab)$/.test(path)) own(id, path, path.endsWith('links.register') ? '/' : '.');
            if(path.endsWith('registerCommand') && !String(id).startsWith(`:${ manifest.id }-`)) problems.push(`${ path } "${ id }" does not start with ":${ manifest.id }-"`);

            added.push(typeof id === 'string' ? `${ path } ${ id }` : path);

            return record(`${ path }()`);
        }
    });

    const volt = new Proxy({}, {
        get: (_, key) =>
        {
            if(key === 'id') return manifest.id;
            if(key === 'version') return manifest.version ?? '';
            if(key === 'text') return textKey => textKey;
            if(key === 'asset') return path => path;
            if(key === 'store') return initial => ({ get: () => initial, set: () => {}, use: () => initial });
            if(key === 'messages' && kind === 'plugin')
                return {
                    on: (value) => (message(value, 'toClient', 'messages.on'), { remove: () => {} }),
                    send: (value) => message(value, 'fromClient', 'messages.send'),
                    request: (value) => (message(value, 'request', 'messages.request'), new Promise(() => {}))
                };
            if(key === 'parts' && kind === 'theme')
            {
                const parts = JSON.parse(readFileSync(new URL('./contract/parts.json', import.meta.url), 'utf8')).parts;

                return {
                    replace: (id) =>
                    {
                        if(!parts.includes(id)) problems.push(`parts.replace: "${ id }" is not a part id`);

                        added.push(`parts.replace ${ id }`);
                    }
                };
            }

            return typeof key === 'symbol' ? undefined : record(String(key));
        }
    });

    installSharedModules();

    const module = await import(pathToFileURL(join(root, 'dist', manifest.entry)).href);
    const definition = module.default;

    if(typeof definition?.activate !== 'function') throw new Error(`${ manifest.entry } has no default export with activate. Export definePlugin({ activate }) or defineTheme({ activate }).`);

    let timer;

    await Promise.race([
        Promise.resolve().then(() => definition.activate(volt)),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`activate did not finish in ${ ACTIVATE_TIME_LIMIT_MS / 1000 } seconds`)), ACTIVATE_TIME_LIMIT_MS); })
    ]).finally(() => clearTimeout(timer));

    if(problems.length) throw new Error(problems.join('\n'));

    return { kind, id: manifest.id, added };
};
