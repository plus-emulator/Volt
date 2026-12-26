/** The SDK stand-ins read their modules from this global. */
export const SHARED_MODULES_GLOBAL = '__voltSharedModules';

/** Plugins get a frozen copy of each module, so they cannot change the exports that Volt and other plugins use. */
export const frozenCopy = (module: object) => {
    const copy: Record<string, unknown> = { ...module };

    if (typeof copy.default === 'object' && copy.default !== null) copy.default = Object.freeze({ ...copy.default });

    return Object.freeze(copy);
};
