import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { isJsonObject, type JsonObject, readJsonObject, readStrings } from './json-object.ts';

const APP_DIRECTORY = 'apps/hotel';
const BYTES_PER_KILOBYTE = 1024;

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
    const { css, file } = readBuiltModule(buildManifest, moduleName);
    for (const download of readStrings([file, css].flat())) downloads.add(download);
  }
  return downloads;
};

const measureBrotliKilobytes = (download: string): number =>
  brotliCompressSync(readFileSync(`${APP_DIRECTORY}/dist/${download}`)).byteLength / BYTES_PER_KILOBYTE;

const { brotliKilobytes, firstRoomModules } = readJsonObject(`${APP_DIRECTORY}/download-budget.json`);
if (!isJsonObject(brotliKilobytes)) throw new Error('download-budget.json has no brotliKilobytes');
const downloads = listDownloads(
  readJsonObject(`${APP_DIRECTORY}/dist/.vite/manifest.json`),
  readStrings(firstRoomModules),
);

for (const extension of new Set([...downloads].map((download) => extname(download)))) {
  const budget = brotliKilobytes[extension.slice(1)];
  if (typeof budget !== 'number') throw new Error(`${extension} files have no download budget`);
  const kilobytes = [...downloads]
    .filter((download) => extname(download) === extension)
    .reduce((total, download) => total + measureBrotliKilobytes(download), 0);
  console.log(`${extension}: ${kilobytes.toFixed(1)} KB of ${budget} KB`);
  if (kilobytes > budget) process.exitCode = 1;
}
