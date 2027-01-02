import { dirname, join } from 'node:path';

const PACKAGE_FOLDER = /^(?:apps|packages|plugins|themes|tools)\/[^/]+\//;
const RELATIVE_PATH = /['"`(](\.{1,2}(?:\/[^'"`)]*)?)['"`)]/g;

export const BASE_CONFIGURATION = '../../tsconfig.base.json';

export const findRelativePaths = (content: string): readonly string[] =>
  [...content.matchAll(RELATIVE_PATH)].flatMap(([, target]) => target ?? []);

export const findEscapes = (path: string, content: string): readonly string[] => {
  const [packageFolder] = PACKAGE_FOLDER.exec(path) ?? [];
  if (!packageFolder) return [];
  return findRelativePaths(content).filter(
    (target) => target !== BASE_CONFIGURATION && !join(dirname(path), target, '/').startsWith(packageFolder),
  );
};
