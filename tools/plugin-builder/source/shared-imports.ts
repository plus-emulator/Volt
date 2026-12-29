import { readFileSync } from 'node:fs';

const SHARED_MODULES_FOLDER = 'apps/hotel/source/shared-modules';

const readSharedNames = (fileName: string): ReadonlySet<string> =>
  new Set(
    readFileSync(`${SHARED_MODULES_FOLDER}/${fileName}`, 'utf8')
      .matchAll(/^ {2}(\w+),$/gm)
      .map(([, name]) => name)
      .filter((name) => name !== undefined),
  );

const SHARED_NAMES = new Map([
  ['solid-js', readSharedNames('solid.ts')],
  ['@solidjs/web', readSharedNames('solid-web.ts')],
]);

export const SHARED_MODULE_NAMES = [...SHARED_NAMES.keys(), '@volt/plugin-api'];

const IMPORT_STATEMENT = /import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g;

export const findUnsharedImports = (code: string): readonly string[] =>
  code
    .matchAll(IMPORT_STATEMENT)
    .flatMap(([, names = '', moduleName = '']) => {
      const sharedNames = SHARED_NAMES.get(moduleName);
      const importedNames = names.split(',').map((name) => name.trim().replace(/\s.*$/, ''));
      return sharedNames ? importedNames.filter((name) => !sharedNames.has(name)) : [];
    })
    .toArray();
