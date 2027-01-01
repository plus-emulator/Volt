import type { HolderReference } from './holder.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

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
  readonly canSelectHolder: boolean;
}

interface AvatarClickAnswer {
  readonly roomIndex: number;
  readonly canSelect: boolean;
}

const USUAL_RULES: ClickRules = { avatars: 'usual', furniture: 'usual' };

const isSameRules = (first: ClickRules, second: ClickRules): boolean =>
  first.avatars === second.avatars && first.furniture === second.furniture;

export class Clicks extends Subscribable {
  #rules = USUAL_RULES;
  #isPauseOffered = false;
  #isPaused = false;
  #isAnswered = false;
  #isInTeamGame = false;
  #answer: AvatarClickAnswer | undefined;
  #menu: HolderMenu | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      this.changeRules(USUAL_RULES);
      this.endPause();
      this.#isAnswered = false;
      this.#isInTeamGame = false;
      this.#answer = undefined;
      this.closeMenu();
    });
  }

  get rules(): ClickRules {
    return this.#isPaused ? USUAL_RULES : this.#rules;
  }

  get hasUsualRules(): boolean {
    return isSameRules(this.#rules, USUAL_RULES);
  }

  get isPauseOffered(): boolean {
    return this.#isPauseOffered;
  }

  get isPaused(): boolean {
    return this.#isPaused;
  }

  get isAnswered(): boolean {
    return this.#isAnswered;
  }

  get isInTeamGame(): boolean {
    return this.#isInTeamGame;
  }

  get answer(): AvatarClickAnswer | undefined {
    return this.#answer;
  }

  get menu(): HolderMenu | undefined {
    return this.#menu;
  }

  changeRules(rules: ClickRules): boolean {
    if (isSameRules(rules, this.#rules)) return false;
    this.#rules = rules;
    this.announce();
    return true;
  }

  offerPause(): void {
    this.#isPauseOffered = true;
  }

  pauseRules(isPaused: boolean): void {
    this.#isPaused = isPaused && this.#isPauseOffered;
    this.announce();
  }

  readonly endPause = (): void => {
    if (!this.#isPauseOffered) return;
    this.#isPauseOffered = false;
    this.pauseRules(false);
  };

  expectAnswers(isAnswered: boolean): void {
    this.#isAnswered = isAnswered;
  }

  playTeamGame(isPlaying: boolean): void {
    this.#isInTeamGame = isPlaying;
  }

  answerAvatar(answer: AvatarClickAnswer, entries: readonly MenuEntry[]): void {
    this.#answer = answer;
    this.openMenu({
      holder: { kind: 'avatar', id: answer.roomIndex },
      entries,
      canSelectHolder: answer.canSelect,
    });
  }

  openMenu(menu: HolderMenu): void {
    this.#menu = menu.entries.length > 0 ? menu : undefined;
    this.announce();
  }

  readonly closeMenu = (): void => {
    if (!this.#menu) return;
    this.#menu = undefined;
    this.announce();
  };
}
