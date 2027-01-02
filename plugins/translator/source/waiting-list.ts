import type { PluginApi } from '@volt/plugin-api';

const TURN_MILLISECONDS = 500;
const MOST_TURNS = 14;

interface Waiting<Value> {
  readonly value: Value;
  readonly turnsLeft: number;
}

export class WaitingList<Value> {
  readonly #wait: PluginApi['wait'];
  #entries: readonly Waiting<Value>[] = [];
  #isTurning = false;

  constructor(wait: PluginApi['wait']) {
    this.#wait = wait;
  }

  add(value: Value): void {
    this.#entries = [...this.#entries, { value, turnsLeft: MOST_TURNS }];
    this.#startTurn();
  }

  takeOldest(isWanted: (value: Value) => boolean): Value | undefined {
    return this.#take(this.#entries.find(({ value }) => isWanted(value)));
  }

  takeNewest(isWanted: (value: Value) => boolean): Value | undefined {
    return this.#take(this.#entries.findLast(({ value }) => isWanted(value)));
  }

  clear(): void {
    this.#entries = [];
  }

  #take(taken: Waiting<Value> | undefined): Value | undefined {
    this.#entries = this.#entries.filter((entry) => entry !== taken);
    return taken?.value;
  }

  #startTurn(): void {
    if (this.#isTurning || this.#entries.length === 0) return;
    this.#isTurning = true;
    this.#wait(TURN_MILLISECONDS, this.#endTurn);
  }

  readonly #endTurn = (): void => {
    this.#isTurning = false;
    this.#entries = this.#entries
      .map(({ turnsLeft, value }) => ({ value, turnsLeft: turnsLeft - 1 }))
      .filter(({ turnsLeft }) => turnsLeft > 0);
    this.#startTurn();
  };
}
