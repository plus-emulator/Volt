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
  #canPause = false;
  #isPaused = false;
  #isAnswered = false;
  #isInTeamGame = false;
  #answer: AvatarClickAnswer | undefined;
  #menu: HolderMenu | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      this.changeRules(USUAL_RULES, false);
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

  get canPause(): boolean {
    return this.#canPause;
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

  changeRules(rules: ClickRules, canPause: boolean): boolean {
    const mustResume = this.#isPaused && !canPause;
    const isNews = mustResume || !isSameRules(rules, this.#rules);
    this.#rules = rules;
    this.#canPause = canPause;
    if (mustResume) this.#isPaused = false;
    if (isNews) this.announce();
    return isNews;
  }

  readonly pauseRules = (isPaused: boolean): void => {
    this.#isPaused = isPaused && this.#canPause;
    this.announce();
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
