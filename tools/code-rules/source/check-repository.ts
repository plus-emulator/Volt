import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { findComments } from './find-comments.ts';
import { isTestPackage, isTestPath } from './find-test-usage.ts';
import { findBoundaryViolations } from './package-boundaries.ts';
import { readPackageManifest, readTypeLibraries } from './package-manifest.ts';
import { findVagueWord } from './vague-words.ts';

const listRepositoryFiles = (): readonly string[] =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter((path) => path !== '' && path !== 'pnpm-lock.yaml' && existsSync(path));

const findPathViolations = (path: string): readonly string[] => {
  const vagueWord = findVagueWord(path);
  return [
    ...(isTestPath(path) ? [`${path}: the client has no tests`] : []),
    ...(vagueWord ? [`${path}: the path uses the vague word "${vagueWord}"`] : []),
  ];
};

const findManifestViolations = (path: string): readonly string[] => {
  const { name, dependencies } = readPackageManifest(path);
  return [
    ...dependencies.filter(isTestPackage).map((dependency) => `${path}: test library ${dependency} is not allowed`),
    ...(path === 'package.json'
      ? []
      : findBoundaryViolations({ name, dependencies, typeLibraries: readTypeLibraries(path) })),
  ];
};

const findFileViolations = (path: string): readonly string[] => [
  ...findPathViolations(path),
  ...findComments(path, readFileSync(path, 'utf8')).map((comment) => `${path}: comment "${comment}"`),
  ...(basename(path) === 'package.json' ? findManifestViolations(path) : []),
];

const violations = listRepositoryFiles().flatMap(findFileViolations);
for (const violation of violations) console.error(violation);
if (violations.length > 0) process.exitCode = 1;
