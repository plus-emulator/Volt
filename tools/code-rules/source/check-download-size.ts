import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { isJsonObject, type JsonObject, readJsonObject, readStrings } from './json-object.ts';

const APP_DIRECTORY = 'apps/hotel';
const BYTES_PER_KILOBYTE = 1024;
const FONT_EXTENSION = '.woff2';
const FIRST_ROOM_FILES = `${APP_DIRECTORY}/source/first-room-files.ts`;
const FIRST_ROOM_TEXT_KEYS = 'packages/interface/source/window-text-keys/first-room-text-keys.ts';
const QUOTED = /'[^']+'/g;

interface DownloadBudget {
  readonly brotliKilobytes: number;
  readonly requests: number;
}

const readBudget = (budget: unknown, extension: string): DownloadBudget => {
  const { brotliKilobytes, requests } = isJsonObject(budget) ? budget : {};
  if (typeof brotliKilobytes !== 'number' || typeof requests !== 'number') {
    throw new Error(`${extension} files have no download budget`);
  }
  return { brotliKilobytes, requests };
};

const readBuiltModule = (buildManifest: JsonObject, moduleName: string): JsonObject => {
  const builtModule = buildManifest[moduleName];
  if (!isJsonObject(builtModule)) throw new Error(`${moduleName} is not in the build manifest`);
  return builtModule;
};

const collectStaticModules = (buildManifest: JsonObject, entryModules: readonly string[]): ReadonlySet<string> => {
  const moduleNames = new Set(entryModules);
  for (const moduleName of moduleNames) {
    const { imports } = readBuiltModule(buildManifest, moduleName);
    for (const importedModule of readStrings(imports)) moduleNames.add(importedModule);
  }
  return moduleNames;
};

const listDownloads = (buildManifest: JsonObject, entryModules: readonly string[]): ReadonlySet<string> => {
  const downloads = new Set<string>();
  for (const moduleName of collectStaticModules(buildManifest, entryModules)) {
    const { assets, css, file } = readBuiltModule(buildManifest, moduleName);
    for (const download of readStrings([file, css, assets].flat())) downloads.add(download);
  }
  return downloads;
};

const measureBrotliKilobytes = (download: string): number =>
  brotliCompressSync(readFileSync(`${APP_DIRECTORY}/dist/${download}`)).byteLength / BYTES_PER_KILOBYTE;

const countNames = (listFile: string): number => {
  const names = readFileSync(listFile, 'utf8').match(QUOTED) ?? [];
  if (names.length === 0) throw new Error(`${listFile} names nothing`);
  return names.length;
};

const { budgets, firstRoomModules, hotelFiles } = readJsonObject(`${APP_DIRECTORY}/download-budget.json`);
if (!isJsonObject(budgets)) throw new Error('download-budget.json has no budgets');
if (!isJsonObject(hotelFiles)) throw new Error('download-budget.json has no hotelFiles');
const { requests: mostHotelFiles, textKeys: mostTextKeys } = hotelFiles;
if (typeof mostHotelFiles !== 'number' || typeof mostTextKeys !== 'number') {
  throw new Error('hotelFiles has no limit for requests or textKeys');
}
const downloads = listDownloads(
  readJsonObject(`${APP_DIRECTORY}/dist/.vite/manifest.json`),
  readStrings(firstRoomModules),
);

const extensions = new Set([...downloads].map((download) => extname(download)));
extensions.delete(FONT_EXTENSION);

for (const extension of extensions) {
  const budget = readBudget(budgets[extension.slice(1)], extension);
  const files = [...downloads].filter((download) => extname(download) === extension);
  const kilobytes = files.reduce((total, file) => total + measureBrotliKilobytes(file), 0);
  console.log(
    `${extension}: ${kilobytes.toFixed(1)} KB of ${budget.brotliKilobytes} KB in ${files.length} of ${budget.requests} requests`,
  );
  if (kilobytes > budget.brotliKilobytes || files.length > budget.requests) process.exitCode = 1;
}

const hotelFileCount = countNames(FIRST_ROOM_FILES);
const textKeyCount = countNames(FIRST_ROOM_TEXT_KEYS);
console.log(
  `hotel files: ${hotelFileCount} of ${mostHotelFiles} requests, ${textKeyCount} of ${mostTextKeys} first-room text keys`,
);
if (hotelFileCount > mostHotelFiles || textKeyCount > mostTextKeys) process.exitCode = 1;
