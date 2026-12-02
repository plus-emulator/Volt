import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { defineConfig, parseAst } from 'vite';
import sirv from 'sirv';
import stripJsonComments from 'strip-json-comments';
import { isValidJsonMode } from './scripts/json-mode.mjs';
import cssLayers from './scripts/css-layers.cjs';

const legacyRendererRoot = resolve(import.meta.dirname, '..', 'renderer');
// Checkouts cloned before a repository rename keep their old folder name, which
// tsconfig.json also points at. Linux is case sensitive, so every earlier name
// (lowercase, and Octane from before the Volt rename) stays in the lookup chain
// or those checkouts resolve to the legacy path and the config throws.
const rendererRoot = ['Volt-Renderer', 'volt-renderer', 'Octane-Renderer', 'octane-renderer']
    .map(folder => resolve(import.meta.dirname, '..', folder))
    .find(existsSync) ?? legacyRendererRoot;

// Game assets live outside the repo, in a sibling directory next to Volt.
// They are NOT placed under public/ on purpose: with ~177k files a symlink
// under public/ makes chokidar try to install a watcher on each one and the
// dev server takes minutes to start on Windows. Serving them with a
// dedicated sirv middleware (below) bypasses chokidar entirely.
const voltFilesRoot = resolve(import.meta.dirname, '..', 'Nitro-Files');
const voltAssetsRoot = resolve(voltFilesRoot, 'nitro-assets');
const swfRoot = resolve(voltFilesRoot, 'swf');

const voltAssetsServer = () => ({
    name: 'nitro-assets-serve',
    configureServer(server)
    {
        if(existsSync(voltAssetsRoot))
        {
            server.middlewares.use('/nitro-assets', sirv(voltAssetsRoot, { dev: true, etag: true, maxAge: 0 }));
        }
        else
        {
            server.config.logger.warn(`[nitro-assets-serve] ${ voltAssetsRoot } not found — /nitro-assets/* requests will 404.`);
        }

        if(existsSync(swfRoot))
        {
            server.middlewares.use('/swf', sirv(swfRoot, { dev: true, etag: true, maxAge: 0 }));
        }
        else
        {
            server.config.logger.warn(`[nitro-assets-serve] ${ swfRoot } not found — /swf/* requests will 404.`);
        }
    },
    configurePreviewServer(server)
    {
        if(existsSync(voltAssetsRoot))
        {
            server.middlewares.use('/nitro-assets', sirv(voltAssetsRoot, { dev: false, etag: true }));
        }
        if(existsSync(swfRoot))
        {
            server.middlewares.use('/swf', sirv(swfRoot, { dev: false, etag: true }));
        }
    }
});

// The app bundle (src/index.tsx) is a dynamic import of bootstrap.ts, so the browser would only
// request it once bootstrap has run. Preload it, its chunks and its CSS from the entry HTML so it
// downloads alongside the bootstrap chunk instead.
const preloadAppBundle = () =>
{
    let base = './';

    return {
        name: 'volt-preload-app-bundle',
        apply: 'build',
        configResolved(config)
        {
            base = config.base;
        },
        transformIndexHtml: {
            order: 'post',
            handler(html, ctx)
            {
                // Only the client page boots the app; the camera page must not download it.
                if(!ctx.path?.endsWith('/index.html')) return html;

                const bundle = ctx.bundle;
                const targets = bundle ? Object.values(bundle).filter(chunk =>
                {
                    if(chunk.type !== 'chunk') return false;
                    const facade = chunk.facadeModuleId?.replace(/\\/g, '/');
                    return facade?.endsWith('/src/index.tsx') || facade?.endsWith('/src/boot/HotelRuntime.ts');
                }) : [];

                if(!targets.length) return html;

                const runtimeScripts = new Set();
                const uiScripts = new Set();
                const styles = new Set();
                const visit = (fileName, bucket) =>
                {
                    const chunk = bundle[fileName];

                    if(!chunk || (chunk.type !== 'chunk') || runtimeScripts.has(fileName) || uiScripts.has(fileName)) return;

                    bucket.add(fileName);
                    chunk.viteMetadata?.importedCss?.forEach(file => styles.add(file));
                    chunk.imports.forEach(dep => visit(dep, bucket));
                };

                targets
                    .filter(chunk => chunk.facadeModuleId?.replace(/\\/g, '/').endsWith('/src/boot/HotelRuntime.ts'))
                    .forEach(chunk => visit(chunk.fileName, runtimeScripts));
                targets
                    .filter(chunk => chunk.facadeModuleId?.replace(/\\/g, '/').endsWith('/src/index.tsx'))
                    .forEach(chunk => visit(chunk.fileName, uiScripts));

                let nextHtml = html.replace(
                    /<script type="module" crossorigin src="([^"]+)"><\/script>/,
                    '<script type="module" crossorigin fetchpriority="high" src="$1"></script>'
                );
                // Promote runtime engine modulepreloads emitted by Vite ahead of UI chunks.
                for(const file of runtimeScripts)
                {
                    const href = `${ base }${ file }`;
                    nextHtml = nextHtml.replace(
                        `<link rel="modulepreload" crossorigin href="${ href }">`,
                        `<link rel="modulepreload" crossorigin fetchpriority="high" href="${ href }">`
                    );
                }
                // Preload all runtime engine chunks at high priority, plus substantial UI chunks (>= 12 KB) and CSS,
                // without flooding <head> with dozens of tiny <5 KB shared helpers.
                const isSubstantialUi = file => (bundle[file]?.code?.length ?? 0) >= 12288 || file.includes('src-');
                const thumbmarkChunk = Object.values(bundle).find(chunk => chunk.type === 'chunk' && chunk.name === 'vendor-thumbmark');
                const tags = [
                    ...[ ...runtimeScripts ].filter(file => !nextHtml.includes(file)).map(file => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, fetchpriority: 'high', href: base + file }, injectTo: 'head' })),
                    ...[ ...uiScripts ].filter(file => !nextHtml.includes(file) && isSubstantialUi(file)).map(file => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: base + file }, injectTo: 'head' })),
                    ...[ ...styles ].map(file => ({ tag: 'link', attrs: { rel: 'preload', as: 'style', crossorigin: true, href: base + file }, injectTo: 'head' }))
                ];

                if(thumbmarkChunk && !runtimeScripts.has(thumbmarkChunk.fileName))
                {
                    const href = JSON.stringify(base + thumbmarkChunk.fileName);
                    tags.push({
                        tag: 'script',
                        children: `try{if(!localStorage.getItem('volt.machineId')){var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.fetchPriority='high';l.href=${ href };document.head.appendChild(l);}}catch(_){}`,
                        injectTo: 'head-prepend'
                    });
                }

                return { html: nextHtml, tags };
            }
        }
    };
};

// Plugins get the whole Renderer and Volt's shared code (the open access). Importing a barrel
// namespace would keep every export in the start chunks, so each open-access module instead
// re-exports the leaf modules behind the barrel. Leaves the start does not use then land in
// chunks that load only with plugins.
const OPEN_ACCESS_PREFIX = 'volt-open-access:';

const voltOpenAccess = () =>
{
    const nameOf = node => node.type === 'Identifier' ? node.name : JSON.stringify(node.value);
    const isTypeOnly = node => node.exportKind === 'type' || node.importKind === 'type';
    const isExport = node => /^(TS)?Export|^TSNamespaceExport/.test(node.type);
    const isReexport = node => node.type === 'ExportAllDeclaration' || (node.type === 'ExportNamedDeclaration' && node.source);
    // A barrel exports only re-exports and types. Any other file is a leaf and is exported whole.
    // Volt itself imports each barrel, so its other statements run without this module.
    const isBarrel = body => body.every(node => !isExport(node) || isTypeOnly(node) || isReexport(node));
    // The names that a file exports from its own code, without `default`. Null when a statement is of a kind this does not read.
    const localExports = body =>
    {
        const names = [];

        for(const node of body.filter(node => isExport(node) && !isTypeOnly(node) && !isReexport(node)))
        {
            if(node.type === 'ExportDefaultDeclaration') continue;
            if(node.type !== 'ExportNamedDeclaration') return null;

            const { declaration } = node;

            if(!declaration) names.push(...node.specifiers.filter(specifier => !isTypeOnly(specifier)).map(specifier => nameOf(specifier.exported)));
            else if(declaration.type === 'VariableDeclaration' && declaration.declarations.every(item => item.id.type === 'Identifier')) names.push(...declaration.declarations.map(item => item.id.name));
            else if((declaration.type === 'FunctionDeclaration' || declaration.type === 'ClassDeclaration') && declaration.id) names.push(declaration.id.name);
            else if(!declaration.type.startsWith('TS') || declaration.type === 'TSEnumDeclaration') return null;
        }

        return names;
    };

    const flatten = async (context, file, out, seen) =>
    {
        if(seen.has(file)) return;
        seen.add(file);

        const code = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
        const lang = /\.([jt]sx?)$/.exec(file)?.[1] ?? 'js';
        let body;

        try
        {
            body = parseAst(code, { lang }).body;
        }
        catch(error)
        {
            throw new Error(`[volt-open-access] cannot parse ${ file }: ${ error.message }`);
        }

        if(!isBarrel(body))
        {
            const locals = localExports(body);

            // A library entry with its own exports and re-exports: its own names come from it, the re-exports from their leaves.
            // So the leaves that Volt does not use stay out of the start chunks.
            if(!locals || !body.some(node => isReexport(node) && !isTypeOnly(node)))
            {
                out.lines.push(`export * from ${ JSON.stringify(file) };`);
                return;
            }

            const fresh = locals.filter(name => !out.names.has(name));

            fresh.forEach(name => out.names.set(name, `${ file }#${ name }`));
            if(fresh.length) out.lines.push(`export { ${ fresh.join(', ') } } from ${ JSON.stringify(file) };`);
        }

        for(const node of body.filter(node => isReexport(node) && !isTypeOnly(node)))
        {
            const resolved = await context.resolve(node.source.value, file);

            if(!resolved) throw new Error(`[volt-open-access] cannot resolve ${ node.source.value } from ${ file }`);

            if(node.type === 'ExportAllDeclaration' && !node.exported)
            {
                await flatten(context, resolved.id, out, seen);
                continue;
            }

            const names = node.exported
                ? [ [ '*', nameOf(node.exported) ] ]
                : node.specifiers.filter(specifier => !isTypeOnly(specifier)).map(specifier => [ nameOf(specifier.local), nameOf(specifier.exported) ]);
            const fresh = names.filter(([ local, exported ]) =>
            {
                const origin = `${ resolved.id }#${ local }`;
                const known = out.names.get(exported);

                // A library can export one binding on two paths. In the code of Volt and the Renderer, two bindings with one name are an error.
                if(known && known !== origin && !/[\\/]node_modules[\\/]/.test(resolved.id)) throw new Error(`[volt-open-access] ${ exported } is exported twice, from ${ known } and from ${ origin }`);
                if(!known) out.names.set(exported, origin);

                return !known;
            });
            const source = JSON.stringify(resolved.id);

            if(!fresh.length) continue;
            if(node.exported) out.lines.push(`export * as ${ fresh[0][1] } from ${ source };`);
            else out.lines.push(`export { ${ fresh.map(([ local, exported ]) => local === exported ? local : `${ local } as ${ exported }`).join(', ') } } from ${ source };`);
        }
    };

    return {
        name: 'volt-open-access',
        resolveId(id)
        {
            if(id.startsWith(OPEN_ACCESS_PREFIX)) return `\0${ id }`;
        },
        async load(id)
        {
            if(!id.startsWith(`\0${ OPEN_ACCESS_PREFIX }`)) return;

            const barrel = await this.resolve(id.slice(OPEN_ACCESS_PREFIX.length + 1), resolve(import.meta.dirname, 'src/index.tsx'));
            const out = { lines: [], names: new Map() };

            await flatten(this, barrel.id, out, new Set());

            return out.lines.join('\n');
        }
    };
};

// postcss.config.js puts Volt's CSS into the `volt` layer. The page declares the order of all layers
// before any CSS loads, and each built CSS file declares it again for pages that load it another way.
const voltCssLayers = () => ({
    name: 'volt-css-layers',
    enforce: 'post',
    transformIndexHtml: () => [ { tag: 'style', children: cssLayers.LAYER_ORDER, injectTo: 'head-prepend' } ],
    generateBundle(options, bundle)
    {
        for(const file of Object.values(bundle).filter(file => file.type === 'asset' && file.fileName.endsWith('.css')))
        {
            const source = String(file.source);
            const unknown = [ ...source.matchAll(/@layer\s+([\w.,\s-]+?)\s*[;{]/g) ]
                .flatMap(match => match[1].split(',').map(name => name.trim().split('.')[0]))
                .filter(name => !cssLayers.LAYERS.includes(name));

            if(unknown.length) this.error(`${ file.fileName } uses the CSS layer "${ unknown[0] }", which is not in the layer order of scripts/css-layers.cjs`);

            file.source = `${ cssLayers.LAYER_ORDER }\n${ source }`;
        }
    }
});

// The contract lists of the SDK are made from the source. A build fails while they are out of date.
const voltContractCheck = () => ({
    name: 'volt-contract-check',
    apply: 'build',
    async buildStart()
    {
        const { staleContractFiles } = await import('./packages/plugin-sdk/scripts/generate-contract.mjs');
        const stale = await staleContractFiles().catch(error => this.error(error.message));

        if(stale.length) this.error(`The SDK contract lists ${ stale.join(', ') } differ from the source. Run node packages/plugin-sdk/scripts/generate-contract.mjs`);
    }
});

// Where the dev server forwards /api/* (login, maintenance, auth). The
// emulator serves that HTTP API on its WebSocket port. Resolution order:
//   1. AUTH_PROXY_TARGET (cmd: set AUTH_PROXY_TARGET=...; PowerShell:
//      $env:AUTH_PROXY_TARGET='...'; the `VAR=value yarn start` form is
//      Unix-only),
//   2. "api.url" in public/configuration/renderer-config.json(c) — the same
//      address the client itself is configured with,
//   3. http://127.0.0.1:2096 (127.0.0.1 rather than localhost: Node may
//      resolve localhost to ::1 while the emulator listens on IPv4 only).
const readConfiguredApiUrl = () =>
{
    const configurationRoot = resolve(import.meta.dirname, 'public', 'configuration');

    for(const fileName of [ 'renderer-config.json', 'renderer-config.jsonc' ])
    {
        const filePath = resolve(configurationRoot, fileName);

        if(!existsSync(filePath)) continue;

        try
        {
            const parsed = JSON.parse(stripJsonComments(readFileSync(filePath, 'utf8'), { trailingCommas: true }));
            const apiUrl = (typeof parsed['api.url'] === 'string') ? parsed['api.url'].trim() : '';

            if(/^https?:\/\//i.test(apiUrl)) return apiUrl.replace(/\/+$/, '');
        }
        catch
        {
            // Unparseable local config: the client reports that itself.
        }
    }

    return '';
};

const authProxyTarget = process.env.AUTH_PROXY_TARGET || readConfiguredApiUrl() || 'http://127.0.0.1:2096';

if(!existsSync(rendererRoot))
{
    // Fail fast with a useful message instead of waiting for Rolldown to
    // report "Failed to resolve import @volt/renderer" deep
    // inside the bundle pass.
    throw new Error(
        '\n  Volt Renderer SDK not found.\n\n' +
        '  vite.config.mjs expects ../Volt-Renderer (or an older name: ../volt-renderer,\n' +
        '  ../Octane-Renderer, ../octane-renderer, ../renderer) next to this repo.\n\n' +
        '  Clone Volt Renderer next to Volt and rerun:\n' +
        '    git clone https://github.com/plus-emulator/Volt-Renderer ../Volt-Renderer\n' +
        '    cd ../Volt-Renderer && yarn install\n\n' +
        '  (See the README for the full setup walkthrough.)\n'
    );
}

// `pixi.js` is aliased to the renderer's own node_modules below, so the copy
// installed there must be the version the renderer pins. A stale install
// otherwise fails at runtime (or worse, renders subtly wrong) instead of here.
const readPackageVersion = (packageJsonPath) =>
{
    try
    {
        return JSON.parse(readFileSync(packageJsonPath, 'utf8')).version ?? '';
    }
    catch
    {
        return '';
    }
};

const rendererPackage = JSON.parse(readFileSync(resolve(rendererRoot, 'package.json'), 'utf8'));
const pinnedPixiVersion = (rendererPackage.dependencies?.['pixi.js'] ?? '').replace(/^[\^~=v]+/, '');
const installedPixiVersion = readPackageVersion(resolve(rendererRoot, 'node_modules', 'pixi.js', 'package.json'));

if(pinnedPixiVersion && (installedPixiVersion !== pinnedPixiVersion))
{
    throw new Error(
        '\n  Volt Renderer node_modules are out of date.\n\n' +
        `  ${ rendererRoot }/package.json pins pixi.js ${ pinnedPixiVersion }, but ` +
        (installedPixiVersion ? `${ installedPixiVersion } is installed.` : 'it is not installed.') + '\n\n' +
        '  Run yarn install in the renderer and retry:\n' +
        `    cd ${ rendererRoot } && yarn install\n`
    );
}

const ReactCompilerConfig = {
    target: '19'
};

const resolveJsonMode = () =>
{
    // VOLT_* is the current name; NITRO_* stays as a fallback for existing setups
    const envOverride = process.env.VOLT_JSON_MODE ?? process.env.NITRO_JSON_MODE;
    if(isValidJsonMode(envOverride)) return envOverride;

    // .nitro-build.json is the legacy name kept for existing local setups
    for(const name of ['.volt-build.json', '.nitro-build.json'])
    {
        const configFile = resolve(import.meta.dirname, name);
        if(!existsSync(configFile)) continue;

        try
        {
            const parsed = JSON.parse(readFileSync(configFile, 'utf8'));
            if(isValidJsonMode(parsed?.jsonMode)) return parsed.jsonMode;
        }
        catch {}
    }

    return 'auto';
};

const voltJsonMode = resolveJsonMode();
const voltSingleBundle = (process.env.VOLT_SINGLE_BUNDLE ?? process.env.NITRO_SINGLE_BUNDLE) === '1';
process.stdout.write(`[vite] __VOLT_JSON_MODE__ = ${ voltJsonMode }\n`);
process.stdout.write(`[vite] VOLT_SINGLE_BUNDLE = ${ voltSingleBundle ? '1' : '0' }\n`);

export default defineConfig({
    base: process.env.VITE_BASE || './',
    plugins: [
        react({
            babel: {
                plugins: [
                    [ 'babel-plugin-react-compiler', ReactCompilerConfig ]
                ]
            }
        }),
        voltAssetsServer(),
        preloadAppBundle(),
        voltOpenAccess(),
        voltCssLayers(),
        voltContractCheck()
    ],
    define: {
        __VOLT_JSON_MODE__: JSON.stringify(voltJsonMode)
    },
    server: {
        fs: {
            allow: [
                resolve(import.meta.dirname),
                rendererRoot,
            ]
        },
        proxy: {
            // Dev-only. Every failure to reach the emulator (not running, bound
            // to another host, TLS on the port) surfaces in the browser as a
            // 502 on /api/..., so the real cause is printed here instead.
            '/api': {
                target: authProxyTarget,
                changeOrigin: true,
                // Allow an https:// target with the emulator's self-signed
                // ssl/cert.pem.
                secure: false,
                configure(proxy)
                {
                    proxy.on('error', (error, req) =>
                    {
                        const code = error?.code || error?.message || 'error';
                        const hint = (code === 'ECONNREFUSED')
                            ? 'nothing is listening there: start the emulator, or check ws.host / ws.port in its config.ini'
                            : (/EPROTO|wrong version|ssl|tls/i.test(String(error?.message)))
                                ? 'the port speaks TLS (emulator log says "SSL: true"): use an https:// target'
                                : 'see the stack above';

                        console.error(
                            `[volt] /api proxy: ${ req?.url || '' } -> ${ authProxyTarget } failed (${ code }); ${ hint }. ` +
                            'Override the target with AUTH_PROXY_TARGET or "api.url" in public/configuration/renderer-config.json.');
                    });
                }
            }
        }
    },
    resolve: {
        tsconfigPaths: true,
        alias: {
            '@': resolve(import.meta.dirname, 'src'),
            '~': resolve(import.meta.dirname, 'node_modules'),
            // Force the umbrella to the source index.ts. Without this,
            // node-module resolution (via the symlink at
            // node_modules/@volt/renderer -> ../volt-renderer)
            // can land on the stale `dist/index.js` when one exists in
            // the renderer working tree — leaving the bundle with
            // pre-snapshot-pattern stubs and producing runtime errors
            // like "TypeError: (intermediate value)() is undefined"
            // when newer code calls getUserDataSnapshot() / .subscribe()
            // / VoltEventType.SESSION_DATA_UPDATED etc.
            '@volt/renderer': resolve(rendererRoot, 'index.ts'),
            '@volt/api': resolve(rendererRoot, 'packages/api/src/index.ts'),
            '@volt/assets': resolve(rendererRoot, 'packages/assets/src/index.ts'),
            '@volt/avatar': resolve(rendererRoot, 'packages/avatar/src/index.ts'),
            '@volt/camera': resolve(rendererRoot, 'packages/camera/src/index.ts'),
            '@volt/communication': resolve(rendererRoot, 'packages/communication/src/index.ts'),
            '@volt/configuration': resolve(rendererRoot, 'packages/configuration/src/index.ts'),
            '@volt/events': resolve(rendererRoot, 'packages/events/src/index.ts'),
            '@volt/localization': resolve(rendererRoot, 'packages/localization/src/index.ts'),
            '@volt/room': resolve(rendererRoot, 'packages/room/src/index.ts'),
            '@volt/session': resolve(rendererRoot, 'packages/session/src/index.ts'),
            '@volt/sound': resolve(rendererRoot, 'packages/sound/src/index.ts'),
            '@volt/utils/src': resolve(rendererRoot, 'packages/utils/src'),
            '@volt/utils': resolve(rendererRoot, 'packages/utils/src/index.ts'),
            // Keep Pixi's exported registration entry ahead of the broad
            // package-directory alias, which would otherwise swallow this
            // subpath and resolve it to a directory that does not exist.
            'pixi.js/advanced-blend-modes': resolve(rendererRoot, 'node_modules/pixi.js/lib/advanced-blend-modes/init.mjs'),
            'pixi.js/browser': resolve(rendererRoot, 'node_modules/pixi.js/lib/environment-browser/browserAll.mjs'),
            'pixi.js': resolve(rendererRoot, 'node_modules/pixi.js'),
            'pixi-filters': resolve(rendererRoot, 'node_modules/pixi-filters'),
            'howler': resolve(rendererRoot, 'node_modules/howler'),
        }
    },
    build: {
        // Keep only tiny icons inline; over HTTP/2-3 inlining thousands of 1-4 KB PNGs bloats the initial CSS/JS.
        assetsInlineLimit: 512,
        chunkSizeWarningLimit: 200000,
        manifest: true,
        rollupOptions: {
            checks: {
                pluginTimings: false
            },
            // camera.html is the page PlusEMU's trusted camera service renders photos with, so it ships with the
            // same renderer as the client. A single bundle has one entry only and leaves it out.
            input: voltSingleBundle ? resolve(import.meta.dirname, 'index.html') : {
                index: resolve(import.meta.dirname, 'index.html'),
                camera: resolve(import.meta.dirname, 'camera.html')
            },
            output: voltSingleBundle ? {
                assetFileNames: 'src/assets/[name]-[hash].[ext]',
                entryFileNames: 'assets/app.js',
                inlineDynamicImports: true
            } : {
                assetFileNames: 'src/assets/[name]-[hash].[ext]',
                // Granular chunking: split the monolithic vendor / volt-renderer
                // bundles into smaller chunks so the browser can fetch them in
                // parallel and CF can cache each independently. Splits chosen
                // by size impact (pixi ~600KB, react ~150KB, framer-motion ~100KB,
                // jodit ~250KB lazy-loaded only by admin news, etc.).
                manualChunks: id =>
                {
                    // Vendor checks first — pixi.js/howler are aliased to
                    // ../volt-renderer/node_modules so they match
                    // `volt-renderer` too. Without this priority, they end
                    // up bundled into volt-renderer instead of getting their
                    // own chunks (pixi alone is ~600KB). Use `/pixi.js/` to
                    // avoid matching path fragments like `assets/pixi.js/`.
                    const norm = id.replace(/\\/g, '/');
                    if(norm.includes('pixi.js') || norm.includes('pixi-filters')) return 'vendor-pixi';
                    if(norm.includes('howler')) return 'vendor-audio';
                    if(norm.includes('@emoji-mart')) return 'vendor-emoji';
                    if(norm.includes('jodit') || norm.includes('@react-page')) return 'vendor-editor';
                    if(norm.includes('@thumbmarkjs')) return 'vendor-thumbmark';
                    if(norm.includes('dompurify')) return 'vendor-dompurify';

                    if(norm.includes('Volt-Renderer') || norm.includes(rendererRoot.replace(/\\/g, '/')))
                    {
                        // Keep lazy renderer asset collections in their own chunks so boot never downloads them.
                        if(norm.includes('/packages/assets/src/assets/group_badge/')) return 'volt-assets-group-badge';
                        if(norm.includes('/packages/assets/src/assets/floor_editor/')) return 'volt-assets-floor-editor';
                        if(norm.includes('/packages/avatar/')) return 'volt-renderer-avatar';
                        if(norm.includes('/packages/communication/')) return 'volt-renderer-comm';
                        if(norm.includes('/packages/room/')) return 'volt-renderer-room';
                        if(norm.includes('/packages/assets/')) return 'volt-renderer-assets';
                        return 'volt-renderer';
                    }

                    if(norm.includes('node_modules'))
                    {
                        // Open access shares these libraries whole. Without a named chunk, the parts that only plugins and themes
                        // use go into chunks that load with them, and the start loads only what Volt uses itself.
                        if(/\/node_modules\/(framer-motion|motion-dom|motion-utils|@tanstack\/(react-)?query-core|@tanstack\/react-query)\//.test(norm)) return undefined;
                        if(norm.includes('@volt/renderer') || norm.includes('renderer3')) return 'volt-renderer';
                        if(norm.match(/\/react(-dom)?\/|\/scheduler\//) || norm.includes('react-error-boundary')) return 'vendor-react';
                        if(norm.includes('framer-motion')) return 'vendor-motion';
                        if(norm.includes('@tanstack')) return 'vendor-query';
                        if(norm.includes('zustand')) return 'vendor-state';
                        if(norm.includes('react-icons')) return 'vendor-icons';
                        if(norm.includes('strip-json-comments')) return 'vendor-jsonc';
                        return 'vendor';
                    }
                }
            }
        }
    }
});
