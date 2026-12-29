import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export interface ScreenMessage {
  readonly kind: 'notification' | 'warning' | 'confirmation';
  readonly body: string;
  readonly mainButton: string;
  readonly otherButton: string | undefined;
}

export interface ScreenKeyboard {
  readonly kind: 'keyboard';
  readonly keys: readonly number[];
  readonly hasLetterArrows: boolean;
  readonly isRepeating: boolean;
}

export interface ScreenChoice {
  readonly name: string;
  readonly text: string;
}

export interface ScreenChoices {
  readonly kind: 'choices';
  readonly name: string;
  readonly choices: readonly ScreenChoice[];
}

export interface WiredScreen {
  readonly furnitureId: number;
  readonly group: string;
  readonly title: string;
  readonly content: ScreenMessage | ScreenKeyboard | ScreenChoices;
}

export interface ScreenSetup {
  readonly furnitureId: number;
  readonly screen: WiredScreen | undefined;
  readonly problem: number;
}

const NO_PROBLEM = 0;
const WARNING_PAUSE_MILLISECONDS = 60_000;

export class WiredScreens extends Subscribable {
  #shown: readonly WiredScreen[] = [];
  #setup: ScreenSetup | undefined;
  #needsWarning = false;
  #isWarningUnderstood = false;
  #nextWarningAt = 0;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      if (this.#needsWarning) this.#postponeWarning();
      if (this.#shown.length === 0 && !this.#setup) return;
      this.#shown = [];
      this.closeSetup();
    });
  }

  get shown(): readonly WiredScreen[] {
    return this.#shown;
  }

  get needsWarning(): boolean {
    return this.#needsWarning;
  }

  get setup(): ScreenSetup | undefined {
    return this.#setup;
  }

  expectScreens(isExpecting: boolean): void {
    if (isExpecting) this.#requestWarning();
    this.announce();
  }

  readonly understandWarning = (): void => {
    this.#isWarningUnderstood = true;
    this.#needsWarning = false;
    this.announce();
  };

  show(screen: WiredScreen): void {
    this.#shown = [...this.#omit(screen.furnitureId), screen];
    if (screen.content.kind !== 'keyboard') this.#requestWarning();
    this.announce();
  }

  close(furnitureId: number): void {
    this.#shown = this.#omit(furnitureId);
    this.announce();
  }

  offerSetup(furnitureId: number): void {
    if (this.#setup?.furnitureId === furnitureId) return;
    this.#changeSetup({ furnitureId, screen: undefined, problem: NO_PROBLEM });
  }

  openSetup(screen: WiredScreen): void {
    if (screen.furnitureId !== this.#setup?.furnitureId) return;
    this.#changeSetup({ furnitureId: screen.furnitureId, screen, problem: NO_PROBLEM });
  }

  answerSetup(furnitureId: number, problem: number): void {
    if (furnitureId !== this.#setup?.furnitureId) return;
    this.#changeSetup(problem === NO_PROBLEM ? undefined : { ...this.#setup, problem });
  }

  readonly closeSetup = (): void => this.#changeSetup(undefined);

  #requestWarning(): void {
    if (!this.#isWarningUnderstood && Date.now() >= this.#nextWarningAt) this.#needsWarning = true;
  }

  #postponeWarning(): void {
    this.#needsWarning = false;
    this.#nextWarningAt = Date.now() + WARNING_PAUSE_MILLISECONDS;
    this.announce();
  }

  #omit(furnitureId: number): readonly WiredScreen[] {
    return this.#shown.filter((screen) => screen.furnitureId !== furnitureId);
  }

  #changeSetup(setup: ScreenSetup | undefined): void {
    this.#setup = setup;
    this.announce();
  }
}
