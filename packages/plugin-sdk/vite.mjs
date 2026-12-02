// Vite settings for a Volt plugin or theme. The build takes React, the Renderer and Volt's shared code
// from Volt at run time through the stand-ins, builds for production, and writes plugin.json or
// theme.json with the hashed name of the entry file.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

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

const voltRoot = join(import.meta.dirname, '../..');
// Volt shares this code with plugins at run time. A bundled copy would be a second Volt or Renderer with its own state.
const sharedSourceFolders = [ join(voltRoot, 'src'), join(voltRoot, '../Volt-Renderer') ].filter(existsSync).map(folder => `${ realpathSync(folder) }${ sep }`);
const SHARED_SPECIFIER = /^(@volt\/|@\/|@layout\/)/;

const noSharedSource = root => ({
    name: 'volt-plugin-no-shared-source',
    enforce: 'pre',
    async resolveId(source, importer, options)
    {
        if(!importer) return null;

        const fail = () => this.error(`${ relative(root, importer) } imports "${ source }". A plugin must not bundle Volt or Renderer code. Import it from "volt-plugin-sdk", "volt-plugin-sdk/renderer" or "volt-plugin-sdk/volt" instead.`);

        if(SHARED_SPECIFIER.test(source)) fail();

        const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });

        if(resolved && sharedSourceFolders.some(folder => resolved.id.startsWith(folder))) fail();

        return resolved;
    }
});

const exactly = specifier => new RegExp(`^${ specifier.replace(/[/.-]/g, '\\$&') }$`);

const defineConfig = ({ root, outDir = join(root, 'dist') }, manifestFile) =>
{
    if(!existsSync(join(standins, 'renderer.js'))) throw new Error('The SDK stand-ins are missing. Run node packages/plugin-sdk/scripts/generate-standins.mjs first.');

    const manifest = JSON.parse(readFileSync(join(root, manifestFile), 'utf8'));

    return {
        root,
        configFile: false,
        mode: 'production',
        logLevel: 'warn',
        define: { 'process.env.NODE_ENV': JSON.stringify('production') },
        resolve: {
            alias: [
                { find: exactly('volt-plugin-sdk'), replacement: join(import.meta.dirname, 'index.js') },
                ...Object.entries(STANDIN_FILES).map(([ specifier, file ]) => ({ find: exactly(specifier), replacement: join(standins, file) }))
            ]
        },
        build: {
            outDir,
            emptyOutDir: true,
            lib: { entry: join(root, 'src/index.tsx'), formats: [ 'es' ] },
            rollupOptions: { output: { entryFileNames: 'index-[hash].js', chunkFileNames: '[name]-[hash].js' } }
        },
        plugins: [ noSharedSource(root), {
            name: 'volt-plugin-manifest',
            generateBundle(options, bundle)
            {
                const entry = Object.values(bundle).find(file => file.type === 'chunk' && file.isEntry);

                this.emitFile({ type: 'asset', fileName: manifestFile, source: `${ JSON.stringify({ ...manifest, entry: entry.fileName }, null, 4) }\n` });
            }
        } ]
    };
};

/** `root` holds plugin.json, src/index.tsx and an optional public/ folder. */
export const definePluginConfig = options => defineConfig(options, 'plugin.json');

/** `root` holds theme.json, src/index.tsx and a public/ folder for the CSS files and images that theme.json names. */
export const defineThemeConfig = options => defineConfig(options, 'theme.json');
