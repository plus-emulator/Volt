interface PackageBoundary {
  readonly canUseBrowser: boolean;
  readonly allowedDependencies: readonly string[];
}

const PACKAGE_BOUNDARIES: Readonly<Record<string, PackageBoundary>> = {
  '@volt/asset-packer': { canUseBrowser: false, allowedDependencies: [] },
  '@volt/assets': { canUseBrowser: true, allowedDependencies: [] },
  '@volt/code-rules': { canUseBrowser: false, allowedDependencies: [] },
  '@volt/hotel': {
    canUseBrowser: true,
    allowedDependencies: [
      '@volt/assets',
      '@volt/interface',
      '@volt/plugin-api',
      '@volt/scene',
      '@volt/session',
      '@volt/webgl',
      '@volt/world',
    ],
  },
  '@volt/interface': { canUseBrowser: true, allowedDependencies: ['@volt/plugin-api', '@volt/world'] },
  '@volt/plugin-api': { canUseBrowser: true, allowedDependencies: ['@volt/world'] },
  '@volt/protocol': { canUseBrowser: false, allowedDependencies: [] },
  '@volt/protocol-generator': { canUseBrowser: false, allowedDependencies: [] },
  '@volt/scene': { canUseBrowser: false, allowedDependencies: ['@volt/world'] },
  '@volt/session': { canUseBrowser: true, allowedDependencies: ['@volt/protocol', '@volt/world'] },
  '@volt/webgl': { canUseBrowser: true, allowedDependencies: ['@volt/assets', '@volt/scene'] },
  '@volt/world': { canUseBrowser: false, allowedDependencies: [] },
};

interface PackageUsage {
  readonly name: string;
  readonly dependencies: readonly string[];
  readonly typeLibraries: readonly string[];
}

export const findBoundaryViolations = ({ name, dependencies, typeLibraries }: PackageUsage): readonly string[] => {
  const boundary = PACKAGE_BOUNDARIES[name];
  if (!boundary) return [`${name} has no entry in package-boundaries.ts`];
  const { allowedDependencies, canUseBrowser } = boundary;
  const forbiddenDependencies = dependencies.filter(
    (dependency) => dependency.startsWith('@volt/') && !allowedDependencies.includes(dependency),
  );
  const hasForbiddenBrowserTypes =
    !canUseBrowser && typeLibraries.some((library) => /^(?:dom|webworker)/i.test(library));
  return [
    ...forbiddenDependencies.map((dependency) => `${name} may not depend on ${dependency}`),
    ...(hasForbiddenBrowserTypes ? [`${name} may not use browser types`] : []),
  ];
};
