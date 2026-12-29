import { isListOf, isNumber, isRecordOf, isText } from '@volt/plugin-api';
import type { PluginMessage, PluginMessages } from '@volt/world';

export interface ServerPlugin {
  readonly id: string;
  readonly messages: number;
  readonly start: number;
}

export interface LinkSources {
  readonly messages: PluginMessages;
  readonly send: (message: PluginMessage) => void;
}

type ServerPluginListener = (serverPlugins: ReadonlyMap<string, ServerPlugin>) => void;
type MessageReceiver = (message: PluginMessage) => void;

const SERVER_PLUGINS_NAME = 'volt.plugins';
const LONGEST_ERROR_TEXT = 200;

const isServerPluginList = isRecordOf<{ readonly plugins: readonly ServerPlugin[] }>({
  plugins: isListOf(isRecordOf<ServerPlugin>({ id: isText, messages: isNumber, start: isNumber })),
});

export class PluginLink {
  readonly #send: LinkSources['send'];
  readonly #onListChange: ServerPluginListener;
  readonly #receiversByPlugin = new Map<string, MessageReceiver>();

  constructor({ messages, send }: LinkSources, onListChange: ServerPluginListener) {
    this.#send = send;
    this.#onListChange = onListChange;
    messages.listen((message) => this.#deliver(message));
  }

  connect(pluginId: string, receive: MessageReceiver): () => void {
    this.#receiversByPlugin.set(pluginId, receive);
    return () => this.#receiversByPlugin.delete(pluginId);
  }

  send(name: string, content: object, questionNumber = 0): void {
    this.#send({ name, questionNumber, content: JSON.stringify(content) });
  }

  reportReady({ id, messages, start }: ServerPlugin, version: string): void {
    this.send('volt.ready', { parts: [{ id, version, messages, start }] });
  }

  reportError(pluginId: string, kind: string, error: unknown): void {
    this.send('volt.error', { id: pluginId, kind, text: String(error).slice(0, LONGEST_ERROR_TEXT) });
  }

  #deliver(message: PluginMessage): void {
    if (message.name !== SERVER_PLUGINS_NAME) {
      this.#receiversByPlugin.get(message.name.slice(0, message.name.indexOf('.')))?.(message);
      return;
    }
    const list: unknown = JSON.parse(message.content);
    if (isServerPluginList(list)) this.#onListChange(new Map(list.plugins.map((plugin) => [plugin.id, plugin])));
  }
}
