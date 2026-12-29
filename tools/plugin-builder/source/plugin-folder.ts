import { existsSync, globSync, readFileSync } from 'node:fs';
import { type Guard, isDictionaryOf, isRecordOf, isText } from '@volt/plugin-api/guards';
import { isMessageContract, type MessageContract } from './message-contract.ts';

interface PluginDescription {
  readonly id: string;
  readonly version: string;
  readonly api: string;
  readonly texts: Readonly<Record<string, string>>;
}

export interface PluginFolder {
  readonly path: string;
  readonly description: PluginDescription;
  readonly contract: MessageContract | undefined;
}

const isPluginDescription = isRecordOf<PluginDescription>({
  id: isText,
  version: isText,
  api: isText,
  texts: isDictionaryOf(isText),
});

const readJson = <Content>(path: string, isContent: Guard<Content>): Content => {
  const content: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isContent(content)) throw new Error(`${path} has an unexpected shape`);
  return content;
};

const readPluginFolder = (path: string): PluginFolder => {
  const description = readJson(`${path}/plugin.json`, isPluginDescription);
  const contractPath = `${path}/messages.json`;
  const contract = existsSync(contractPath) ? readJson(contractPath, isMessageContract) : undefined;
  if (contract && contract.plugin !== description.id) throw new Error(`${contractPath} belongs to ${contract.plugin}`);
  return { path, description, contract };
};

export const readPluginFolders = (): readonly PluginFolder[] =>
  globSync('plugins/*/plugin.json').map((path) => readPluginFolder(path.replace(/\/plugin\.json$/, '')));
