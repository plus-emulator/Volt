import { isDictionaryOf, isListOf, isMissingOr, isNumber, isRecordOf, isText } from '@volt/world/guards';

export interface PluginDescription {
  readonly id: string;
  readonly version: string;
  readonly api: string;
  readonly texts: Readonly<Record<string, string>>;
}

export interface PluginManifest extends PluginDescription {
  readonly entry: string;
  readonly styles: readonly string[];
  readonly messages: number | undefined;
}

const API_VERSION = '2.0';
const PLUGIN_ID = /^[a-z][a-z\d-]*$/;
const CLIENT_ID = 'volt';

const DESCRIPTION_GUARDS = { id: isText, version: isText, api: isText, texts: isDictionaryOf(isText) };

export const isPluginDescription = isRecordOf<PluginDescription>(DESCRIPTION_GUARDS);

export const isPluginManifest = isRecordOf<PluginManifest>({
  ...DESCRIPTION_GUARDS,
  entry: isText,
  styles: isListOf(isText),
  messages: isMissingOr(isNumber),
});

export const checkPluginDescription = (path: string, { api, id }: PluginDescription): void => {
  if (!PLUGIN_ID.test(id) || id === CLIENT_ID) throw new Error(`${path} has the id "${id}", which is not allowed`);
  if (api !== API_VERSION) throw new Error(`${path} needs plugin API ${api}, and this client has ${API_VERSION}`);
};
