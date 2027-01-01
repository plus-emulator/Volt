import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export type WiredCategory = 'trigger' | 'action' | 'condition' | 'selector' | 'addon' | 'variable';

export const NO_VARIABLE = '0';

export type PickList = 'picks' | 'secondPicks';

export interface WiredSettings {
  readonly picks: readonly number[];
  readonly secondPicks: readonly number[];
  readonly numbers: readonly number[];
  readonly text: string;
  readonly variableIds: readonly string[];
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly delay: number;
  readonly quantifier: number;
  readonly isFilter: boolean;
  readonly isInverted: boolean;
}

export interface WiredVariable {
  readonly id: string;
  readonly type: number;
  readonly name: string;
  readonly holder: number;
  readonly canBeGiven: boolean;
  readonly canBeWritten: boolean;
  readonly hasValue: boolean;
  readonly isHidden: boolean;
  readonly availability: number;
  readonly canBeIntercepted: boolean;
  readonly isAlwaysAvailable: boolean;
  readonly isLimitedToStack: boolean;
  readonly hasCreationTime: boolean;
  readonly hasUpdateTime: boolean;
  readonly valueNames: ReadonlyMap<number, string>;
  readonly fallbackName: string | undefined;
}

export interface LeaderboardStack {
  readonly rankingId: number;
  readonly x: number;
  readonly y: number;
  readonly variableCount: number;
  readonly variables: readonly {
    readonly id: string;
    readonly name: string;
    readonly isPermanent: boolean;
    readonly hasValue: boolean;
  }[];
}

export interface WiredSuggestions {
  readonly variablesHash: number | undefined;
  readonly roomValue: number | undefined;
  readonly sharedVariables: readonly { readonly roomName: string; readonly variable: WiredVariable }[];
  readonly groups: readonly { readonly id: number; readonly name: string }[];
  readonly inputNames: readonly string[];
  readonly menuItems: readonly { readonly buttonId: string; readonly isForPlayers: boolean }[];
  readonly effectIds: readonly number[];
  readonly leaderboard: LeaderboardStack | undefined;
  readonly placeholders: readonly string[];
}

export interface WiredBox {
  readonly category: WiredCategory;
  readonly code: number;
  readonly furnitureId: number;
  readonly settings: WiredSettings;
  readonly usualSettings: WiredSettings;
  readonly furnitureChoices: readonly (readonly number[])[];
  readonly playerChoices: readonly (readonly number[])[];
  readonly mostPicks: number;
  readonly canPickWalls: boolean;
  readonly quantified: number;
  readonly isNegative: boolean;
  readonly suggestions: WiredSuggestions;
}

export type WiredReply =
  | { readonly kind: 'saved' }
  | { readonly kind: 'keyCreated'; readonly isReadKey: boolean; readonly key: string }
  | { readonly kind: 'refused'; readonly reason: string; readonly details: ReadonlyMap<string, string> };

interface WiredPermissions {
  readonly canChange: boolean;
  readonly canRead: boolean;
}

interface VariableChanges {
  readonly hash: number;
  readonly removedIds: readonly string[];
  readonly changed: readonly { readonly hash: number; readonly variable: WiredVariable }[];
}

type BoxCatcher = (box: WiredBox) => boolean;

export class Wired extends Subscribable {
  #opened: WiredBox | undefined;
  #reply: WiredReply | undefined;
  #canChange = false;
  #canRead = false;
  #variablesHash = 0;
  #variables: ReadonlyMap<string, WiredVariable> = new Map();
  #variableHashes = new Map<string, number>();
  #catchBox: BoxCatcher | undefined;

  constructor(room: Room) {
    super();
    room.subscribe((change) => {
      if (change.kind === 'cleared') this.#forgetRoom();
      if (change.kind !== 'furniture' || !this.#opened || room.findFurniture(change.furniture)) return;
      if (change.furniture.kind === 'floor' && change.furniture.id === this.#opened.furnitureId) this.close();
    });
  }

  get opened(): WiredBox | undefined {
    return this.#opened;
  }

  get reply(): WiredReply | undefined {
    return this.#reply;
  }

  get canChange(): boolean {
    return this.#canChange;
  }

  get canRead(): boolean {
    return this.#canRead;
  }

  get variables(): ReadonlyMap<string, WiredVariable> {
    return this.#variables;
  }

  get variablesHash(): number {
    return this.#variablesHash;
  }

  get variableHashes(): ReadonlyMap<string, number> {
    return this.#variableHashes;
  }

  allow({ canChange, canRead }: WiredPermissions): void {
    this.#canChange = canChange;
    this.#canRead = canRead;
    this.announce();
  }

  catchBoxes(catchBox: BoxCatcher): () => void {
    this.#catchBox = catchBox;
    return () => {
      if (this.#catchBox === catchBox) this.#catchBox = undefined;
    };
  }

  open(box: WiredBox): void {
    if (this.#catchBox?.(box)) return;
    this.#opened = box;
    this.#reply = undefined;
    this.announce();
  }

  readonly close = (): void => {
    if (!this.#opened) return;
    this.#opened = undefined;
    this.#reply = undefined;
    this.announce();
  };

  answer(reply: WiredReply | undefined): void {
    this.#reply = reply;
    this.announce();
  }

  changeVariables({ changed, hash, removedIds }: VariableChanges): void {
    const variables = new Map(this.#variables);
    for (const id of removedIds) {
      variables.delete(id);
      this.#variableHashes.delete(id);
    }
    for (const { hash: variableHash, variable } of changed) {
      variables.set(variable.id, variable);
      this.#variableHashes.set(variable.id, variableHash);
    }
    this.#variables = variables;
    this.#variablesHash = hash;
    this.announce();
  }

  #forgetRoom(): void {
    this.#variables = new Map();
    this.#variableHashes = new Map();
    this.#variablesHash = 0;
    this.#canChange = false;
    this.#canRead = false;
    this.close();
  }
}
