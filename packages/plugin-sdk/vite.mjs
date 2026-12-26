// Vite settings for a Volt plugin or theme. The build takes React, the Renderer and Volt's shared code
// from Volt at run time through the stand-ins, builds for production, and writes plugin.json or
// theme.json with the hashed name of the entry file and of the CSS file that the build makes.
// A client part of a two-part plugin names the messages.json of its server part: the build writes
// src/messages.gen.ts from it and the `messages` number into dist/plugin.json.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve, sep } from 'node:path';
import { syncMessages } from './messages.mjs';

const standins = join(import.meta.dirname, 'standins');
const STANDIN_FILES = {
    'volt-plugin-sdk/renderer': 'renderer.js',
    'volt-plugin-sdk/volt': 'volt.js',
    react: 'react.js',
    'react/jsx-runtime': 'react-jsx-runtime.js',
    'react/jsx-dev-runtime': 'react-jsx-dev-runtime.js',
    'react/compiler-runtime': 'react-compiler-runtime.js',
    'react-dom': 'react-dom.js',
    'react-dom/client': 'react-dom-client.js',
    'pixi.js': 'pixi.js',
    'framer-motion': 'framer-motion.js',
    '@tanstack/react-query': 'react-query.js',
    zustand: 'zustand.js',
    'zustand/vanilla': 'zustand-vanilla.js'
};

// Volt shares these libraries at run time. A copy in a build would have its own state and would not work with Volt.
const SHARED_PACKAGES = [ 'react', 'react-dom', 'scheduler', 'pixi.js', '@pixi', 'framer-motion', 'motion-dom', '@tanstack/react-query', '@tanstack/query-core', 'zustand' ];
const SHARED_PACKAGE_PATH = new RegExp(`[\\\\/]node_modules[\\\\/](${ SHARED_PACKAGES.map(name => name.replace(/[.]/g, '\\.').replace('/', '[\\\\/]')).join('|') })[\\\\/]`);
const SHARED_SPECIFIER = /^(@volt\/|@\/|@layout\/)/;

const voltRoot = join(import.meta.dirname, '../..');
// Inside the Volt repository, the source of Volt and the Renderer must not end up in a build either.
const isInVolt = existsSync(join(voltRoot, 'src/plugins')) && existsSync(join(voltRoot, 'scripts/renderer-folder.mjs'));
const rendererRoot = isInVolt ? (await import('../../scripts/renderer-folder.mjs')).findRendererRoot(voltRoot) : null;
const sharedSourceFolders = isInVolt ? [ realpathSync(join(voltRoot, 'src')), rendererRoot ].filter(Boolean).map(folder => `${ folder }${ sep }`) : [];

const noSecondCopy = root => ({
    name: 'volt-plugin-no-second-copy',
    enforce: 'pre',
    async resolveId(source, importer, options)
    {
        if(!importer) return null;

        const fail = () => this.error(`${ relative(root, importer) } imports "${ source }". A plugin must not bundle Volt or Renderer code. Import it from "volt-plugin-sdk", "volt-plugin-sdk/renderer" or "volt-plugin-sdk/volt" instead.`);

        if(SHARED_SPECIFIER.test(source)) fail();

        const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });

        if(resolved && sharedSourceFolders.some(folder => resolved.id.startsWith(folder))) fail();

        return resolved;
    },
    generateBundle()
    {
        const copy = [ ...this.getModuleIds() ].find(id => SHARED_PACKAGE_PATH.test(id));

        if(copy) this.error(`The build would bring its own copy of ${ copy.match(SHARED_PACKAGE_PATH)[1] } (${ relative(root, copy) }). Volt shares this library with plugins, so import it by its normal name and let the SDK stand-in pass on the copy of Volt.`);
    }
});

const exactly = specifier => new RegExp(`^${ specifier.replace(/[/.-]/g, '\\$&') }$`);

/** Tailwind from the project, when it has it. Without a PostCSS config here, Vite would look for one in the folders above the project. */
const postcssPlugins = root =>
{
    try
    {
        const tailwind = createRequire(join(root, 'package.json'))('@tailwindcss/postcss');

        return [ tailwind({ base: join(root, 'src') }) ];
    }
    catch
    {
        return [];
    }
};

const findEntry = root =>
{
    const entry = [ 'src/index.tsx', 'src/index.ts' ].map(file => join(root, file)).find(existsSync);

    if(!entry) throw new Error(`${ root } has no src/index.tsx or src/index.ts`);

    return entry;
};

/** The camera page draws photos without the client, so a photo file gets only these stand-ins. */
const PHOTO_STANDINS = [ 'renderer.js', 'pixi.js' ].map(file => join(standins, file));

/** All chunks that a chunk imports, itself included. */
const withImports = (bundle, fileName, seen = new Set()) =>
{
    if(!seen.has(fileName) && bundle[fileName]?.type === 'chunk')
    {
        seen.add(fileName);
        bundle[fileName].imports.forEach(name => withImports(bundle, name, seen));
    }

    return seen;
};

const defineConfig = (options, manifestFile) =>
{
    const root = resolve(options.root);
    const outDir = resolve(options.outDir ?? join(root, 'dist'));

    if(!existsSync(join(standins, 'renderer.js'))) throw new Error('The SDK stand-ins are missing. Run node packages/plugin-sdk/scripts/generate-standins.mjs first.');

    const manifestPath = join(root, manifestFile);
    const serverPart = options.serverPart ? resolve(root, options.serverPart) : null;
    const entry = findEntry(root);
    const photo = manifestFile === 'plugin.json' ? [ 'src/photo.tsx', 'src/photo.ts' ].map(file => join(root, file)).find(existsSync) : undefined;
    let contract = null;

    const chunkOf = (bundle, file) => file && Object.values(bundle).find(chunk => chunk.type === 'chunk' && chunk.isEntry && chunk.facadeModuleId && resolve(chunk.facadeModuleId) === realpathSync(file));

    return {
        /** Read by the command volt-plugin. Vite does not use it. */
        voltPlugin: { kind: manifestFile === 'plugin.json' ? 'plugin' : 'theme', root, serverPart },
        root,
        configFile: false,
        mode: 'production',
        logLevel: 'warn',
        define: { 'process.env.NODE_ENV': JSON.stringify('production') },
        css: { postcss: { plugins: postcssPlugins(root) } },
        resolve: {
            alias: [
                { find: exactly('volt-plugin-sdk'), replacement: join(import.meta.dirname, 'index.js') },
                ...Object.entries(STANDIN_FILES).map(([ specifier, file ]) => ({ find: exactly(specifier), replacement: join(standins, file) }))
            ]
        },
        build: {
            outDir,
            emptyOutDir: true,
            lib: { entry: { index: entry, ...(photo ? { photo } : {}) }, formats: [ 'es' ], cssFileName: 'style' },
            rollupOptions: { output: { entryFileNames: '[name]-[hash].js', chunkFileNames: '[name]-[hash].js', assetFileNames: '[name]-[hash][extname]' } }
        },
        plugins: [ noSecondCopy(root), {
            name: 'volt-plugin-manifest',
            buildStart()
            {
                this.addWatchFile(manifestPath);

                if(!serverPart) return;

                this.addWatchFile(serverPart);

                try
                {
                    contract = syncMessages(root, serverPart, JSON.parse(readFileSync(manifestPath, 'utf8')).id).contract;
                }
                catch(error)
                {
                    this.error(error.message);
                }
            },
            generateBundle(options, bundle)
            {
                if(!photo) return;

                const modules = [ ...withImports(bundle, chunkOf(bundle, photo).fileName) ].flatMap(name => Object.keys(bundle[name].modules));
                const wrong = modules.find(id => id.startsWith(standins) && !PHOTO_STANDINS.includes(id));

                if(wrong) this.error(`${ relative(root, photo) } uses ${ relative(standins, wrong).replace('.js', '') }. A photo file has only "volt-plugin-sdk/renderer" and "pixi.js": the camera page runs without the client.`);
            },
            // The CSS file of the build exists only after Vite wrote its own files.
            writeBundle(options, bundle)
            {
                const { $schema, ...manifest } = JSON.parse(readFileSync(manifestPath, 'utf8'));
                const photoFile = photo ? { photo: chunkOf(bundle, photo).fileName } : {};
                const builtStyles = Object.values(bundle).filter(file => file.type === 'asset' && file.fileName.endsWith('.css')).map(file => file.fileName);
                const styles = [ ...(manifest.styles ?? []), ...builtStyles ];

                if(serverPart && manifest.messages !== undefined) this.error(`${ manifestFile } has "messages", and the build takes the number from ${ relative(root, serverPart) }. Remove "messages" from ${ manifestFile }.`);

                const messages = contract ? { messages: contract.messages } : {};

                writeFileSync(join(options.dir, manifestFile), `${ JSON.stringify({ ...manifest, ...messages, entry: chunkOf(bundle, entry).fileName, ...photoFile, ...(styles.length ? { styles } : {}) }, null, 4) }\n`);
            }
        } ]
    };
};

/**
 * `root` holds plugin.json, src/index.tsx and an optional public/ folder.
 * `serverPart` is the path of the messages.json of the server part, for a two-part plugin.
 * A plugin with `src/photo.ts` also draws in photos. The build makes a file of its own from it.
 */
export const definePluginConfig = options => defineConfig(options, 'plugin.json');

/** `root` holds theme.json, src/index.tsx and a public/ folder for the CSS files and images that theme.json names. */
export const defineThemeConfig = options => defineConfig(options, 'theme.json');
