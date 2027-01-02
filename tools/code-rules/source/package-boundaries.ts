import { BASE_CONFIGURATION } from './find-escapes.ts';
import type { PackageManifest, TypeConfiguration } from './package-manifest.ts';

interface PackageBoundary {
  readonly canUseBrowser: boolean;
  readonly allowedDependencies: readonly string[];
}

const INTERFACE_LIBRARIES = ['@solidjs/web', 'solid-js', 'vite'];
const PLUGIN_BOUNDARY: PackageBoundary = {
  canUseBrowser: true,
  allowedDependencies: ['@volt/plugin-api', ...INTERFACE_LIBRARIES],
};

const PACKAGE_BOUNDARIES: Readonly<Record<string, PackageBoundary>> = {
  '@volt/asset-packer': {
    canUseBrowser: false,
    allowedDependencies: ['@volt/assets', '@volt/interface', '@types/node'],
  },
  '@volt/assets': { canUseBrowser: true, allowedDependencies: [] },
  '@volt/benchmark': {
    canUseBrowser: true,
    allowedDependencies: [
      '@volt/assets',
      '@volt/hotel',
      '@volt/interface',
      '@volt/webgl',
      '@volt/world',
      '@solidjs/vite-plugin',
      ...INTERFACE_LIBRARIES,
    ],
  },
  '@volt/camera': {
    canUseBrowser: true,
    allowedDependencies: [
      '@volt/assets',
      '@volt/hotel',
      '@volt/interface',
      '@volt/scene',
      '@volt/session',
      '@volt/webgl',
      '@volt/world',
      ...INTERFACE_LIBRARIES,
    ],
  },
  '@volt/code-rules': { canUseBrowser: false, allowedDependencies: ['@oxlint/plugins', '@types/node', 'oxc-parser'] },
  '@volt/hotel': {
    canUseBrowser: true,
    allowedDependencies: [
      '@volt/assets',
      '@volt/interface',
      '@volt/plugin-api',
      '@volt/plugin-host',
      '@volt/scene',
      '@volt/session',
      '@volt/snowstorm',
      '@volt/sound',
      '@volt/webgl',
      '@volt/world',
      '@fontsource/ubuntu',
      '@solidjs/vite-plugin',
      ...INTERFACE_LIBRARIES,
    ],
  },
  '@volt/interface': { canUseBrowser: true, allowedDependencies: ['@volt/world', ...INTERFACE_LIBRARIES] },
  '@volt/battle-pass': PLUGIN_BOUNDARY,
  '@volt/build-bar': PLUGIN_BOUNDARY,
  '@volt/build-tool': PLUGIN_BOUNDARY,
  '@volt/command-list': PLUGIN_BOUNDARY,
  '@volt/delete-furniture': PLUGIN_BOUNDARY,
  '@volt/fishing': PLUGIN_BOUNDARY,
  '@volt/friend-categories': PLUGIN_BOUNDARY,
  '@volt/habbo-retros': PLUGIN_BOUNDARY,
  '@volt/hotel-scene': PLUGIN_BOUNDARY,
  '@volt/lamp-glow': PLUGIN_BOUNDARY,
  '@volt/plugin-api': {
    canUseBrowser: true,
    allowedDependencies: ['@volt/interface', '@volt/world', ...INTERFACE_LIBRARIES],
  },
  '@volt/plugin-builder': {
    canUseBrowser: false,
    allowedDependencies: ['@volt/plugin-api', '@solidjs/vite-plugin', '@types/node', 'vite'],
  },
  '@volt/plugin-host': {
    canUseBrowser: true,
    allowedDependencies: ['@volt/interface', '@volt/plugin-api', '@volt/world', ...INTERFACE_LIBRARIES],
  },
  '@volt/protocol': { canUseBrowser: false, allowedDependencies: [] },
  '@volt/protocol-generator': { canUseBrowser: false, allowedDependencies: ['@types/node'] },
  '@volt/scene': { canUseBrowser: false, allowedDependencies: ['@volt/world'] },
  '@volt/session': { canUseBrowser: true, allowedDependencies: ['@volt/protocol', '@volt/world'] },
  '@volt/snowstorm': { canUseBrowser: false, allowedDependencies: ['@volt/world'] },
  '@volt/sound': { canUseBrowser: true, allowedDependencies: ['@volt/world'] },
  '@volt/translator': PLUGIN_BOUNDARY,
  '@volt/webgl': { canUseBrowser: true, allowedDependencies: ['@volt/scene', 'vite'] },
  '@volt/world': { canUseBrowser: false, allowedDependencies: [] },
  volt: {
    canUseBrowser: false,
    allowedDependencies: [
      '@biomejs/biome',
      'knip',
      'oxlint',
      'oxlint-tsgolint',
      'stylelint',
      'stylelint-config-standard',
      'typescript',
    ],
  },
};

interface PackageUsage {
  readonly folder: string;
  readonly manifest: PackageManifest;
  readonly configuration: TypeConfiguration;
}

const BROWSER_TYPES = /^(?:lib\.)?(?:dom|webworker)|^vite\b|^@types\/web/i;
const OWN_OPTIONS = new Set(['jsx', 'jsxImportSource', 'lib', 'types']);
const GLOBAL_DECLARATION =
  /^\s*(?:export )?declare (?:abstract )?(?:class|const|function|let|namespace|var|global)\b *(\w*)/gm;
const SHARED_GLOBALS = new Set(['TextDecoder', 'TextEncoder']);

const canUseBrowser = (folder: string): boolean => PACKAGE_BOUNDARIES[`@volt/${folder}`]?.canUseBrowser ?? false;

const findConfigurationViolations = (folder: string, configuration: TypeConfiguration): readonly string[] => {
  const { base, optionNames, typeLibraries } = configuration;
  const hasBrowserTypes = typeLibraries.some((library) => BROWSER_TYPES.test(library));
  return [
    ...(base === BASE_CONFIGURATION ? [] : [`tsconfig.json must extend ${BASE_CONFIGURATION}`]),
    ...optionNames.filter((name) => !OWN_OPTIONS.has(name)).map((name) => `tsconfig.json may not set ${name}`),
    ...(hasBrowserTypes && !canUseBrowser(folder) ? ['browser types are not allowed'] : []),
  ];
};

export const findDependencyViolations = ({ dependencies, name }: PackageManifest): readonly string[] => {
  const boundary = PACKAGE_BOUNDARIES[name];
  if (!boundary) return [`${name} has no entry in package-boundaries.ts`];
  return dependencies
    .filter((dependency) => !boundary.allowedDependencies.includes(dependency))
    .map((dependency) => `${name} may not depend on ${dependency}`);
};

export const findPackageViolations = ({ configuration, folder, manifest }: PackageUsage): readonly string[] => [
  ...(manifest.name === `@volt/${folder}` ? [] : [`${manifest.name} must have the name of its folder`]),
  ...findConfigurationViolations(folder, configuration),
];

export const findGlobalDeclarations = (folder: string, content: string): readonly string[] =>
  canUseBrowser(folder)
    ? []
    : [...content.matchAll(GLOBAL_DECLARATION)]
        .map(([, name = '']) => name)
        .filter((name) => !SHARED_GLOBALS.has(name));
