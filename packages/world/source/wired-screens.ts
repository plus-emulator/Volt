import type { Room } from './room.ts';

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

export class WiredScreens {
  readonly #listeners = new Set<() => void>();
  #shown: readonly WiredScreen[] = [];
  #setup: ScreenSetup | undefined;
  #isExpectingScreens = false;
  #isWarningUnderstood = false;

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared' || (this.#shown.length === 0 && !this.#setup)) return;
      this.#shown = [];
      this.closeSetup();
    });
  }

  get shown(): readonly WiredScreen[] {
    return this.#shown;
  }

  get needsWarning(): boolean {
    if (this.#isWarningUnderstood) return false;
    return this.#isExpectingScreens || this.#shown.some(({ content }) => content.kind !== 'keyboard');
  }

  get setup(): ScreenSetup | undefined {
    return this.#setup;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  expectScreens(isExpecting: boolean): void {
    this.#isExpectingScreens = isExpecting;
    this.#notify();
  }

  readonly understandWarning = (): void => {
    this.#isWarningUnderstood = true;
    this.#notify();
  };

  show(screen: WiredScreen): void {
    this.#shown = [...this.#omit(screen.furnitureId), screen];
    this.#notify();
  }

  close(furnitureId: number): void {
    this.#shown = this.#omit(furnitureId);
    this.#notify();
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

  #omit(furnitureId: number): readonly WiredScreen[] {
    return this.#shown.filter((screen) => screen.furnitureId !== furnitureId);
  }

  #changeSetup(setup: ScreenSetup | undefined): void {
    this.#setup = setup;
    this.#notify();
  }

  #notify(): void {
    for (const listener of this.#listeners) listener();
  }
}
