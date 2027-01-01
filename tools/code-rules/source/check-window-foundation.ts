import { listDownloads, readBuildManifest, readBuiltFile, readDownloadBudget } from './build-manifest.ts';
import { isJsonObject, readStrings } from './json-object.ts';

const FOUNDATION_FILE = /\/window-foundation-[^/]+\.css$/;
const TEXT_FILE = /\.(?:css|js)$/;
const SETTING = /(--[a-z][a-z\d-]*)\s*:/g;
const USE = /var\(\s*(--[a-z][a-z\d-]*)/g;
const SCROLLING = /overflow(?:-[a-z]+)?\s*:[^;}]*\b(?:auto|scroll)\b/;

const listNames = (content: string, pattern: RegExp): ReadonlySet<string> =>
  new Set([...content.matchAll(pattern)].flatMap(([, name]) => name ?? []));

const readContents = (files: ReadonlySet<string>): string =>
  [...files]
    .filter((file) => TEXT_FILE.test(file))
    .map((file) => readBuiltFile(file).toString())
    .join('\n');

const buildManifest = readBuildManifest();
const lazyModules = Object.entries(buildManifest).flatMap(([name, builtModule]) =>
  isJsonObject(builtModule) && builtModule['isDynamicEntry'] === true ? [name] : [],
);
const firstRoomFiles = listDownloads(buildManifest, readStrings(readDownloadBudget()['firstRoomModules']));
const foundationFile = [...listDownloads(buildManifest, lazyModules)].find((file) => FOUNDATION_FILE.test(file));
if (!foundationFile) throw new Error('No lazy part imports window-foundation.css');

const firstRoomContents = readContents(firstRoomFiles);
const foundationNames = listNames(readBuiltFile(foundationFile).toString(), SETTING).difference(
  listNames(firstRoomContents, SETTING),
);

const findFoundationUses = (contents: string): readonly string[] => [
  ...listNames(contents, USE).intersection(foundationNames),
  ...(SCROLLING.test(contents) ? ['a scrollbar'] : []),
];

const firstRoomUses = listNames(firstRoomContents, USE).intersection(foundationNames);
const violations = [
  ...[...firstRoomUses].map((name) => `The first room reads ${name}, which only window-foundation.css sets`),
  ...lazyModules.flatMap((moduleName) => {
    const files = listDownloads(buildManifest, [moduleName]);
    if (files.has(foundationFile)) return [];
    const uses = findFoundationUses(readContents(files.difference(firstRoomFiles)));
    return uses.length > 0 ? [`${moduleName} needs window-foundation.css for ${uses.join(', ')}`] : [];
  }),
];
for (const violation of violations) console.error(violation);
if (violations.length > 0) process.exitCode = 1;
else console.log(`window foundation: ${foundationNames.size} tokens, ${lazyModules.length} lazy parts`);
