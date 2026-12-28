import { dirname, join } from 'node:path';
import { isJsonObject, readJsonObject, readStrings } from './json-object.ts';

const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'] as const;

interface PackageManifest {
  readonly name: string;
  readonly dependencies: readonly string[];
}

export const readPackageManifest = (path: string): PackageManifest => {
  const manifest = readJsonObject(path);
  const name = manifest['name'];
  if (typeof name !== 'string') throw new Error(`${path} has no name`);
  const dependencies = DEPENDENCY_FIELDS.flatMap((field) => {
    const versionsByPackage = manifest[field];
    return isJsonObject(versionsByPackage) ? Object.keys(versionsByPackage) : [];
  });
  return { name, dependencies };
};

export const readTypeLibraries = (manifestPath: string): readonly string[] => {
  const { compilerOptions } = readJsonObject(join(dirname(manifestPath), 'tsconfig.json'));
  return isJsonObject(compilerOptions) ? readStrings(compilerOptions['lib']) : [];
};
