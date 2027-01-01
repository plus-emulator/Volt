import { readServerForms, type ServerForm } from './server-forms.ts';

export interface PluginMessage {
  readonly name: string;
  readonly questionNumber: number;
  readonly content: string;
}

type MessageListener = (message: PluginMessage) => void;

const WIRED_FORMS_NAME = 'volt.wired';
const MOST_WAITING_MESSAGES = 100;

export class PluginMessages {
  #waitingMessages: readonly PluginMessage[] = [];
  #listener: MessageListener | undefined;
  #wiredForms: readonly ServerForm[] = [];

  get wiredForms(): readonly ServerForm[] {
    return this.#wiredForms;
  }

  listen(listener: MessageListener): void {
    this.#listener = listener;
    for (const message of this.#waitingMessages) listener(message);
    this.#waitingMessages = [];
  }

  receive(message: PluginMessage): void {
    if (message.name === WIRED_FORMS_NAME) this.#wiredForms = readServerForms(message.content);
    else if (this.#listener) this.#listener(message);
    else this.#waitingMessages = [...this.#waitingMessages.slice(1 - MOST_WAITING_MESSAGES), message];
  }
}
