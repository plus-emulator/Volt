export interface PluginMessage {
  readonly name: string;
  readonly questionNumber: number;
  readonly content: string;
}

type MessageListener = (message: PluginMessage) => void;

export class PluginMessages {
  #waitingMessages: readonly PluginMessage[] = [];
  #listener: MessageListener | undefined;

  listen(listener: MessageListener): void {
    this.#listener = listener;
    for (const message of this.#waitingMessages) listener(message);
    this.#waitingMessages = [];
  }

  receive(message: PluginMessage): void {
    if (this.#listener) this.#listener(message);
    else this.#waitingMessages = [...this.#waitingMessages, message];
  }
}
