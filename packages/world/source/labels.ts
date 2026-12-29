import type { Room } from './room.ts';

export interface FurnitureLabel {
  readonly furnitureId: number;
  readonly text: string;
  readonly color: number;
  readonly isForEveryone: boolean;
  readonly isAlwaysOpen: boolean;
}

export type LabelStyle = Pick<FurnitureLabel, 'color' | 'isForEveryone' | 'isAlwaysOpen'>;

export class Labels {
  readonly #listeners = new Set<() => void>();
  #labels: ReadonlyMap<number, FurnitureLabel> = new Map();

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'cleared' && this.#labels.size > 0) this.replace([]);
    });
  }

  get byFurnitureId(): ReadonlyMap<number, FurnitureLabel> {
    return this.#labels;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  replace(labels: readonly FurnitureLabel[]): void {
    this.#labels = new Map(labels.map((label) => [label.furnitureId, label]));
    for (const listener of this.#listeners) listener();
  }

  change(changed: readonly FurnitureLabel[], removedIds: readonly number[]): void {
    const kept = [...this.#labels.values()].filter(({ furnitureId }) => !removedIds.includes(furnitureId));
    this.replace([...kept, ...changed]);
  }
}
