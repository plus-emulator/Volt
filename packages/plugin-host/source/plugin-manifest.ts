import { isDictionaryOf, isListOf, isMissingOr, isNumber, isRecordOf, isText } from '@volt/plugin-api';

export interface PluginManifest {
  readonly id: string;
  readonly version: string;
  readonly api: string;
  readonly entry: string;
  readonly styles: readonly string[];
  readonly texts: Readonly<Record<string, string>>;
  readonly messages: number | undefined;
}

const API_VERSION = /^2\.0$/;

const isPluginManifest = isRecordOf<PluginManifest>({
  id: isText,
  version: isText,
  api: isText,
  entry: isText,
  styles: isListOf(isText),
  texts: isDictionaryOf(isText),
  messages: isMissingOr(isNumber),
});

export const loadPluginManifest = async (folderUrl: string): Promise<PluginManifest> => {
  const manifest: unknown = await (await fetch(`${folderUrl}/plugin.json`, { cache: 'no-cache' })).json();
  if (!isPluginManifest(manifest)) throw new Error(`${folderUrl}/plugin.json is incomplete`);
  if (!API_VERSION.test(manifest.api)) throw new Error(`${manifest.id} needs plugin API ${manifest.api}`);
  return manifest;
};
