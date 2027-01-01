import { type Guard, isRecordOf, type Plugin } from '@volt/plugin-api';
import type { PluginManifest } from '@volt/plugin-api/description';
import { loadPluginManifest } from './plugin-manifest.ts';

export interface LoadedPlugin {
  readonly folderUrl: string;
  readonly manifest: PluginManifest;
  readonly plugin: Plugin;
}

const isActivate = (value: unknown): value is Plugin['activate'] => typeof value === 'function';
const isPluginModule: Guard<{ readonly plugin: Plugin }> = isRecordOf({
  plugin: isRecordOf<Plugin>({ activate: isActivate }),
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

export const loadPlugin = async (
  folderUrl: string,
  claim: (manifest: PluginManifest) => void,
): Promise<LoadedPlugin> => {
  const manifest = await loadPluginManifest(folderUrl);
  claim(manifest);
  const locate = (path: string): string => new URL(`${folderUrl}/${path}`, location.href).href;
  const [plugin] = await Promise.all([
    loadModule(locate(manifest.entry)),
    ...manifest.styles.map((path) => loadStyles(locate(path))),
  ]);
  return { folderUrl, manifest, plugin };
};
