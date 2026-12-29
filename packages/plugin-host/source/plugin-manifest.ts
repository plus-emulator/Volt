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
const PLUGIN_ID = /^[a-z][a-z\d-]*$/;
const CLIENT_ID = 'volt';

const isPluginId = (value: unknown): value is string => isText(value) && PLUGIN_ID.test(value) && value !== CLIENT_ID;

const isPluginManifest = isRecordOf<PluginManifest>({
  id: isPluginId,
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
