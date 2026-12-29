import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { isJsonObject, type JsonObject, readJsonObject, readStrings } from './json-object.ts';

const APP_DIRECTORY = 'apps/hotel';
const BYTES_PER_KILOBYTE = 1024;
const FONT_EXTENSION = '.woff2';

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

const { budgets, firstRoomModules } = readJsonObject(`${APP_DIRECTORY}/download-budget.json`);
if (!isJsonObject(budgets)) throw new Error('download-budget.json has no budgets');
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
