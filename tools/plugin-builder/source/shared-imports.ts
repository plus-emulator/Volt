import { readFileSync } from 'node:fs';

const SHARED_MODULES_FOLDER = 'apps/hotel/source/shared-modules';

const EXPORT_LIST = /export\s*\{([^}]*)\}/g;

const splitNames = (names: string): readonly string[] =>
  names
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '');

const readSharedNames = (fileName: string): ReadonlySet<string> =>
  new Set(
    readFileSync(`${SHARED_MODULES_FOLDER}/${fileName}`, 'utf8')
      .matchAll(EXPORT_LIST)
      .flatMap(([, names = '']) => splitNames(names)),
  );

const SHARED_NAMES = new Map([
  ['solid-js', readSharedNames('solid.ts')],
  ['@solidjs/web', readSharedNames('solid-web.ts')],
]);

export const SHARED_MODULE_NAMES = [...SHARED_NAMES.keys(), '@volt/plugin-api'];

const IMPORT_STATEMENT = /import\s*([\w$\s*,]*)(?:\{([^}]*)\}\s*)?from\s*["']([^"']+)["']/g;

export const findUnsharedImports = (code: string): readonly string[] =>
  code
    .matchAll(IMPORT_STATEMENT)
    .flatMap(([, wholeImport = '', names = '', moduleName = '']) => {
      const sharedNames = SHARED_NAMES.get(moduleName);
      if (!sharedNames) return [];
      if (wholeImport !== '') return [`${moduleName} as a whole`];
      const importedNames = splitNames(names).map((name) => name.replace(/\s.*$/, ''));
      return importedNames.filter((name) => !sharedNames.has(name));
    })
    .toArray();
