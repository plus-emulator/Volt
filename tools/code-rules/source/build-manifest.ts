import { readFileSync } from 'node:fs';
import { isJsonObject, type JsonObject, readJsonObject, readStrings } from './json-object.ts';

export const APP_DIRECTORY = 'apps/hotel';

export const readDownloadBudget = (): JsonObject => readJsonObject(`${APP_DIRECTORY}/download-budget.json`);

export const readBuildManifest = (): JsonObject => readJsonObject(`${APP_DIRECTORY}/dist/.vite/manifest.json`);

export const readBuiltFile = (file: string): Buffer => readFileSync(`${APP_DIRECTORY}/dist/${file}`);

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

export const listDownloads = (buildManifest: JsonObject, entryModules: readonly string[]): ReadonlySet<string> => {
  const downloads = new Set<string>();
  for (const moduleName of collectStaticModules(buildManifest, entryModules)) {
    const { assets, css, file } = readBuiltModule(buildManifest, moduleName);
    for (const download of readStrings([file, css, assets].flat())) downloads.add(download);
  }
  return downloads;
};
