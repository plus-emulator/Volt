import { type Guard, isRecordOf, type Plugin, type Theme } from '@volt/plugin-api';
import type { PluginManifest } from '@volt/plugin-api/description';
import { locateRelease } from '@volt/plugin-api/folder-manifest';
import { loadPluginManifest } from './plugin-manifest.ts';

export interface LoadedPlugin {
  readonly folderUrl: string;
  readonly filesUrl: string;
  readonly manifest: PluginManifest;
  readonly plugin: Plugin;
}

const isActivate = (value: unknown): value is Plugin['activate'] => typeof value === 'function';
const isPluginModule: Guard<{ readonly plugin: Plugin }> = isRecordOf({
  plugin: isRecordOf<Plugin>({ activate: isActivate }),
});
const isThemeActivate = (value: unknown): value is Theme['activate'] => typeof value === 'function';
const isThemeModule: Guard<{ readonly theme: Theme }> = isRecordOf({
  theme: isRecordOf<Theme>({ activate: isThemeActivate }),
});

const loadStyles = (url: string): Promise<void> => {
  const { promise, reject, resolve } = Promise.withResolvers<void>();
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.addEventListener('load', () => resolve());
  link.addEventListener('error', () => reject(new Error(`${url} did not load`)));
  document.head.append(link);
  return promise;
};

const loadModule = async (url: string): Promise<Plugin> => {
  const loadedModule: unknown = await import(url);
  if (!isPluginModule(loadedModule)) throw new Error(`${url} exports no plugin`);
  return loadedModule.plugin;
};

const locateOnPage = (path: string): string => new URL(path, location.href).href;

export const loadTheme = async (path: string): Promise<Theme> => {
  const loadedModule: unknown = await import(locateOnPage(path));
  if (!isThemeModule(loadedModule)) throw new Error(`${path} exports no theme`);
  return loadedModule.theme;
};

export const loadPlugin = async (
  folderUrl: string,
  claim: (manifest: PluginManifest) => void,
): Promise<LoadedPlugin> => {
  const manifest = await loadPluginManifest(folderUrl);
  claim(manifest);
  const filesUrl = locateRelease(folderUrl, manifest.base);
  const locate = (path: string): string => locateOnPage(`${filesUrl}/${path}`);
  const [plugin] = await Promise.all([
    loadModule(locate(manifest.entry)),
    ...manifest.styles.map((path) => loadStyles(locate(path))),
  ]);
  return { folderUrl, filesUrl, manifest, plugin };
};
