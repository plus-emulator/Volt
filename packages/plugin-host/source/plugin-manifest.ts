import { checkPluginDescription, isPluginManifest, type PluginManifest } from '@volt/plugin-api/description';

export const loadPluginManifest = async (folderUrl: string): Promise<PluginManifest> => {
  const path = `${folderUrl}/plugin.json`;
  const manifest: unknown = await (await fetch(path, { cache: 'no-cache' })).json();
  if (!isPluginManifest(manifest)) throw new Error(`${path} is incomplete`);
  checkPluginDescription(path, manifest);
  return manifest;
};
