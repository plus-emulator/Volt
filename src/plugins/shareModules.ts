import * as React from 'react';
import * as ReactCompilerRuntime from 'react/compiler-runtime';
import * as ReactJsxDevRuntime from 'react/jsx-dev-runtime';
import * as ReactJsxRuntime from 'react/jsx-runtime';
import * as ReactDom from 'react-dom';
import * as ReactDomClient from 'react-dom/client';

/** The SDK stand-ins read their modules from this global. */
const SHARED_MODULES_GLOBAL = '__voltSharedModules';

/** Puts Volt's React, the Renderer and Volt's shared code in one frozen global before any plugin file runs. */
export const shareModules = async (publicParts: Record<string, unknown>) => {
    if (SHARED_MODULES_GLOBAL in globalThis) return;

    const [renderer, api, common, hooks, state] = await Promise.all([
        import('volt-open-access:@volt/renderer'),
        import('volt-open-access:./api'),
        import('volt-open-access:./common'),
        import('volt-open-access:./hooks'),
        import('volt-open-access:./state')
    ]);

    Object.defineProperty(globalThis, SHARED_MODULES_GLOBAL, {
        value: Object.freeze({
            react: React,
            'react/jsx-runtime': ReactJsxRuntime,
            'react/jsx-dev-runtime': ReactJsxDevRuntime,
            'react/compiler-runtime': ReactCompilerRuntime,
            'react-dom': ReactDom,
            'react-dom/client': ReactDomClient,
            '@volt/renderer': renderer,
            'volt/api': api,
            'volt/common': common,
            'volt/hooks': hooks,
            'volt/state': state,
            'volt-plugin-sdk': Object.freeze(publicParts)
        })
    });
};
