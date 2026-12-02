import * as React from 'react';
import * as ReactCompilerRuntime from 'react/compiler-runtime';
import * as ReactJsxDevRuntime from 'react/jsx-dev-runtime';
import * as ReactJsxRuntime from 'react/jsx-runtime';
import * as ReactDom from 'react-dom';
import * as ReactDomClient from 'react-dom/client';

/** The SDK stand-ins read their modules from this global. */
const SHARED_MODULES_GLOBAL = '__voltSharedModules';

/** Plugins get a frozen copy of each module, so they cannot change the exports that Volt and other plugins use. */
const frozenCopy = (module: object) => {
    const copy: Record<string, unknown> = { ...module };

    if (typeof copy.default === 'object' && copy.default !== null) copy.default = Object.freeze({ ...copy.default });

    return Object.freeze(copy);
};

let shared: Promise<void> | undefined;

/** Puts Volt's React, the Renderer and Volt's shared code in one frozen global before any plugin file runs. The theme and the plugins share one call. */
export const shareModules = (publicParts: Record<string, unknown>) => (shared ??= defineSharedModules(publicParts));

const defineSharedModules = async (publicParts: Record<string, unknown>) => {
    const [renderer, api, common, hooks, state] = await Promise.all([
        import('volt-open-access:@volt/renderer'),
        import('volt-open-access:./api'),
        import('volt-open-access:./common'),
        import('volt-open-access:./hooks'),
        import('volt-open-access:./state')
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
            'volt-plugin-sdk': frozenCopy(publicParts)
        })
    });
};
