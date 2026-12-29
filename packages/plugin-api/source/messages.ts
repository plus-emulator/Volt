import type { Guard } from '@volt/world';

export interface ServerMessage<Content> {
  readonly name: string;
  readonly isContent: Guard<Content>;
}

export interface ClientMessage {
  readonly name: string;
  readonly content: object;
}

export interface ServerQuestion<Answer> extends ClientMessage {
  readonly isAnswer: Guard<Answer>;
}

export interface PluginMessenger {
  readonly listen: <Content>(message: ServerMessage<Content>, onArrive: (content: Content) => void) => () => void;
  readonly send: (message: ClientMessage) => void;
  readonly ask: <Answer>(question: ServerQuestion<Answer>) => Promise<Answer | undefined>;
}
