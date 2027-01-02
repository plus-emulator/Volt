import { isDictionaryOf, isListOf, isMissingOr, isNumber, isRecordOf, isText } from '@volt/world/guards';
import { isFolderId, isMadeFor, isReleaseFolder } from './folder-manifest.ts';

export interface PluginDescription {
  readonly id: string;
  readonly name: string | undefined;
  readonly version: string;
  readonly api: string;
  readonly texts: Readonly<Record<string, string>>;
}

export interface PluginManifest extends PluginDescription {
  readonly base: string | undefined;
  readonly install: number | undefined;
  readonly entry: string;
  readonly styles: readonly string[];
  readonly messages: number | undefined;
}

export const API_VERSION = '2.1';
const CLIENT_ID = 'volt';

const DESCRIPTION_GUARDS = {
  id: isText,
  name: isMissingOr(isText),
  version: isText,
  api: isText,
  texts: isDictionaryOf(isText),
};

export const isPluginDescription = isRecordOf<PluginDescription>(DESCRIPTION_GUARDS);

export const isPluginManifest = isRecordOf<PluginManifest>({
  ...DESCRIPTION_GUARDS,
  base: isMissingOr(isReleaseFolder),
  install: isMissingOr(isNumber),
  entry: isText,
  styles: isListOf(isText),
  messages: isMissingOr(isNumber),
});

export const checkPluginDescription = (path: string, { api, id }: PluginDescription): void => {
  if (!isFolderId(id) || id === CLIENT_ID) throw new Error(`${path} has the id "${id}", which is not allowed`);
  if (!isMadeFor(api, API_VERSION)) {
    throw new Error(`${path} needs plugin API ${api}, and this client has ${API_VERSION}`);
  }
};

export const namePluginValues = (pluginId: string): string => `plugin.${pluginId}.`;
