import { dirname, join } from 'node:path';
import { isJsonObject, readJsonObject, readStrings } from './json-object.ts';

const EXACT_VERSION = /^(?:workspace:\*|\d+\.\d+\.\d+[\w.-]*)$/;
const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'] as const;

export interface PackageManifest {
  readonly name: string;
  readonly dependencies: readonly string[];
  readonly aliases: readonly string[];
  readonly fieldNames: readonly string[];
}

export const readPackageManifest = (path: string): PackageManifest => {
  const manifest = readJsonObject(path);
  const name = manifest['name'];
  if (typeof name !== 'string') throw new Error(`${path} has no name`);
  const versions = DEPENDENCY_FIELDS.flatMap((field) => {
    const versionsByPackage = manifest[field];
    return isJsonObject(versionsByPackage) ? Object.entries(versionsByPackage) : [];
  });
  return {
    name,
    dependencies: versions.map(([dependency]) => dependency),
    fieldNames: Object.keys(manifest),
    aliases: versions.filter(([, version]) => !EXACT_VERSION.test(String(version))).map(([dependency]) => dependency),
  };
};

export interface TypeConfiguration {
  readonly base: unknown;
  readonly optionNames: readonly string[];
  readonly typeLibraries: readonly string[];
}

export const readTypeConfiguration = (manifestPath: string): TypeConfiguration => {
  const { compilerOptions, extends: base } = readJsonObject(join(dirname(manifestPath), 'tsconfig.json'));
  const options = isJsonObject(compilerOptions) ? compilerOptions : {};
  return {
    base,
    optionNames: Object.keys(options),
    typeLibraries: [options['lib'], options['types']].flatMap(readStrings),
  };
};
