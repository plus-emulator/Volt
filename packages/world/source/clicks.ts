import type { HolderReference } from './holder.ts';
import type { Room } from './room.ts';

export interface ClickRules {
  readonly avatars: 'usual' | 'walkBehind' | 'passThrough';
  readonly furniture: 'usual' | 'passThrough';
}

export interface MenuEntry {
  readonly id: number;
  readonly text: string;
  readonly isEnabled: boolean;
}

export interface HolderMenu {
  readonly holder: HolderReference;
  readonly entries: readonly MenuEntry[];
}

interface AvatarClickAnswer {
  readonly roomIndex: number;
  readonly canSelect: boolean;
}

const USUAL_RULES: ClickRules = { avatars: 'usual', furniture: 'usual' };

export class Clicks {
  readonly #listeners = new Set<() => void>();
  #rules = USUAL_RULES;
  #isAnswered = false;
  #answer: AvatarClickAnswer | undefined;
  #menu: HolderMenu | undefined;

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      this.#rules = USUAL_RULES;
      this.#isAnswered = false;
      this.#answer = undefined;
      this.closeMenu();
    });
  }

  get rules(): ClickRules {
    return this.#rules;
  }

  get isAnswered(): boolean {
    return this.#isAnswered;
  }

  get answer(): AvatarClickAnswer | undefined {
    return this.#answer;
  }

  get menu(): HolderMenu | undefined {
    return this.#menu;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  changeRules(rules: ClickRules): void {
    this.#rules = rules;
  }

  expectAnswers(isAnswered: boolean): void {
    this.#isAnswered = isAnswered;
  }

  answerAvatar(answer: AvatarClickAnswer, entries: readonly MenuEntry[]): void {
    this.#answer = answer;
    this.openMenu({ holder: { kind: 'avatar', id: answer.roomIndex }, entries });
  }

  openMenu(menu: HolderMenu): void {
    this.#menu = menu.entries.length > 0 ? menu : undefined;
    this.#notify();
  }

  readonly closeMenu = (): void => {
    if (!this.#menu) return;
    this.#menu = undefined;
    this.#notify();
  };

  #notify(): void {
    for (const listener of this.#listeners) listener();
  }
}
