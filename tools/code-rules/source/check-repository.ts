import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, extname } from 'node:path';
import { findFolderViolations } from './app-folders.ts';
import { findComments } from './find-comments.ts';
import { findEscapes } from './find-escapes.ts';
import { findUnmatchedProperties } from './find-unmatched-properties.ts';
import { findUnreadTexts } from './find-unread-texts.ts';
import { isTestPath } from './find-test-usage.ts';
import { findWrittenSizes } from './find-written-sizes.ts';
import { findDependencyViolations, findGlobalDeclarations, findPackageViolations } from './package-boundaries.ts';
import { readPackageManifest, readTypeConfiguration } from './package-manifest.ts';
import { findVagueWord } from './vague-words.ts';

const listRepositoryFiles = (): readonly string[] =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter((path) => path !== '' && path !== 'pnpm-lock.yaml' && existsSync(path));

const ROOT_CONFIGURATIONS = new Set([
  '.oxlintrc.json',
  'biome.json',
  'knip.json',
  'stylelint.config.js',
  'tools/knip.env',
]);
const CONFIGURATION_PATH = /(?:^|\/)\.?(?:biome|eslint|knip|oxlint|stylelint)[^/]*$/;

const CHECK_FIELDS = new Set(['knip', 'stylelint']);

const findPathViolations = (path: string): readonly string[] => {
  const vagueWord = findVagueWord(path);
  const isStrayConfiguration = CONFIGURATION_PATH.test(path) && !ROOT_CONFIGURATIONS.has(path);
  return [
    ...(isTestPath(path) ? ['the client has no tests'] : []),
    ...(vagueWord ? [`the path uses the vague word "${vagueWord}"`] : []),
    ...(isStrayConfiguration ? ['only the root of the repository configures the checks'] : []),
  ];
};

const findManifestViolations = (path: string): readonly string[] => {
  const manifest = readPackageManifest(path);
  return [
    ...findDependencyViolations(manifest),
    ...manifest.aliases.map((dependency) => `${dependency} needs an exact version, not another name or path`),
    ...manifest.fieldNames.filter((name) => CHECK_FIELDS.has(name)).map((name) => `${name} is configured in the root`),
    ...(path === 'package.json'
      ? []
      : findPackageViolations({
          folder: basename(dirname(path)),
          manifest,
          configuration: readTypeConfiguration(path),
        })),
  ];
};

const CODE_EXTENSIONS = new Set(['.css', '.html', '.js', '.json', '.ts', '.tsx']);

const findContentViolations = (path: string, content: string): readonly string[] => {
  if (!CODE_EXTENSIONS.has(extname(path))) return [];
  const [, folder = ''] = path.split('/');
  return [
    ...findEscapes(path, content).map((target) => `"${target}" leaves the package`),
    ...findFolderViolations(path, content),
    ...(extname(path) === '.ts'
      ? findGlobalDeclarations(folder, content).map((name) => `a package without a browser may not declare ${name}`)
      : []),
  ];
};

const findFileViolations = ([path, content]: readonly [path: string, content: string]): readonly string[] =>
  [
    ...findPathViolations(path),
    ...findComments(path, content).map((comment) => `comment "${comment}"`),
    ...findContentViolations(path, content),
    ...(basename(path) === 'package.json' ? findManifestViolations(path) : []),
  ].map((violation) => `${path}: ${violation}`);

const contents = new Map(listRepositoryFiles().map((path) => [path, readFileSync(path, 'utf8')]));
const violations = [
  ...[...contents].flatMap(findFileViolations),
  ...findUnmatchedProperties(contents),
  ...findUnreadTexts(contents),
  ...findWrittenSizes(contents),
];
for (const violation of violations) console.error(violation);
if (violations.length > 0) process.exitCode = 1;
