import { dirname, join } from 'node:path';

const PACKAGE_FOLDER = /^(?:apps|packages|plugins|tools)\/[^/]+\//;
const RELATIVE_PATH = /['"`(](\.{1,2}(?:\/[^'"`)]*)?)['"`)]/g;

export const BASE_CONFIGURATION = '../../tsconfig.base.json';

export const findEscapes = (path: string, content: string): readonly string[] => {
  const [packageFolder] = PACKAGE_FOLDER.exec(path) ?? [];
  if (!packageFolder) return [];
  return [...content.matchAll(RELATIVE_PATH)]
    .flatMap(([, target]) => target ?? [])
    .filter((target) => target !== BASE_CONFIGURATION && !join(dirname(path), target, '/').startsWith(packageFolder));
};
