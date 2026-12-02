import * as React from 'react';
import * as ReactCompilerRuntime from 'react/compiler-runtime';
import * as ReactJsxDevRuntime from 'react/jsx-dev-runtime';
import * as ReactJsxRuntime from 'react/jsx-runtime';
import * as ReactDom from 'react-dom';
import * as ReactDomClient from 'react-dom/client';
import { wiredParts } from './wiredParts';

/** The SDK stand-ins read their modules from this global. */
const SHARED_MODULES_GLOBAL = '__voltSharedModules';

/** Plugins get a frozen copy of each module, so they cannot change the exports that Volt and other plugins use. */
const frozenCopy = (module: object) => {
    const copy: Record<string, unknown> = { ...module };

    if (typeof copy.default === 'object' && copy.default !== null) copy.default = Object.freeze({ ...copy.default });

    return Object.freeze(copy);
};

/**
 * The libraries that keep state of their own: the drawing library of the Renderer, the animation library, the query library and the store library.
 * A second copy in a theme or plugin would not see the state of Volt, so they get the copy of Volt.
 */
const loadSharedLibraries = async () => {
    const [pixi, motion, query, store, storeVanilla] = await Promise.all([
        import('volt-open-access:pixi.js'),
        import('volt-open-access:framer-motion'),
        import('volt-open-access:@tanstack/react-query'),
        import('volt-open-access:zustand'),
        import('volt-open-access:zustand/vanilla')
    ]);

    return { 'pixi.js': pixi, 'framer-motion': motion, '@tanstack/react-query': query, zustand: store, 'zustand/vanilla': storeVanilla };
};

let shared: Promise<void> | undefined;

/** Puts Volt's React, the Renderer and Volt's shared code in one frozen global before any plugin file runs. The theme and the plugins share one call. */
export const shareModules = (publicParts: Record<string, unknown>) => (shared ??= defineSharedModules(publicParts));

const defineSharedModules = async (publicParts: Record<string, unknown>) => {
    const [renderer, api, common, hooks, state, libraries] = await Promise.all([
        import('volt-open-access:@volt/renderer'),
        import('volt-open-access:./api'),
        import('volt-open-access:./common'),
        import('volt-open-access:./hooks'),
        import('volt-open-access:./state'),
        loadSharedLibraries()
    ]);

    Object.defineProperty(globalThis, SHARED_MODULES_GLOBAL, {
        value: Object.freeze({
            react: frozenCopy(React),
            'react/jsx-runtime': frozenCopy(ReactJsxRuntime),
            'react/jsx-dev-runtime': frozenCopy(ReactJsxDevRuntime),
            'react/compiler-runtime': frozenCopy(ReactCompilerRuntime),
            'react-dom': frozenCopy(ReactDom),
            'react-dom/client': frozenCopy(ReactDomClient),
            '@volt/renderer': frozenCopy(renderer),
            'volt/api': frozenCopy(api),
            'volt/common': frozenCopy(common),
            'volt/hooks': frozenCopy(hooks),
            'volt/state': frozenCopy(state),
            ...Object.fromEntries(Object.entries(libraries).map(([specifier, module]) => [specifier, frozenCopy(module)])),
            'volt-plugin-sdk': frozenCopy({ ...publicParts, ...wiredParts })
        })
    });
};
