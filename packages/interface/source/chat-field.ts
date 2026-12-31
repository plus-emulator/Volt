import { type Accessor, createSignal, type Setter } from 'solid-js';

export interface SuggestionList {
  readonly listId: string;
  readonly activeId: string;
}

type KeyHandler = (event: KeyboardEvent) => boolean;
type MessageChanger = (text: string) => string;

export class ChatField {
  readonly text: Accessor<string>;
  readonly isFocused: Accessor<boolean>;
  readonly suggestions: Accessor<SuggestionList | undefined>;
  readonly changeText: Setter<string>;
  readonly changeFocus: Setter<boolean>;
  readonly showSuggestions: Setter<SuggestionList | undefined>;
  readonly #keyHandlers = new Set<KeyHandler>();
  readonly #messageChangers = new Set<MessageChanger>();
  #element: HTMLInputElement | undefined;

  constructor() {
    [this.text, this.changeText] = createSignal('', { ownedWrite: true });
    [this.isFocused, this.changeFocus] = createSignal(false, { ownedWrite: true });
    [this.suggestions, this.showSuggestions] = createSignal<SuggestionList | undefined>(undefined, {
      ownedWrite: true,
    });
  }

  readonly attach = (element: HTMLInputElement | undefined): void => {
    this.#element = element;
    if (!element) this.changeText('');
  };

  focus(): void {
    this.#element?.focus();
  }

  leave(): void {
    this.#element?.blur();
  }

  write(text: string): void {
    if (!this.#element) return;
    this.changeText(text);
    this.focus();
  }

  handleKeys(handler: KeyHandler): () => void {
    this.#keyHandlers.add(handler);
    return () => this.#keyHandlers.delete(handler);
  }

  changeMessages(changer: MessageChanger): () => void {
    this.#messageChangers.add(changer);
    return () => this.#messageChangers.delete(changer);
  }

  takeMessage(): string {
    const typedText = this.text().trim();
    this.changeText('');
    return this.#messageChangers.values().reduce((text, change) => change(text), typedText);
  }

  offerKey(event: KeyboardEvent): boolean {
    return this.#keyHandlers.values().some((handler) => handler(event));
  }
}
