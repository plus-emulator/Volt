import {
  type FurnitureReference,
  NO_VARIABLE,
  type PickList,
  type WiredBox,
  type WiredSettings,
  type WiredVariable,
  writePick,
} from '@volt/world';
import { type Accessor, createSignal, type Element as SolidElement, type Setter } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { WiredControls } from '../wired-controls.ts';

export type WiredField = (props: { readonly form: WiredForm }) => SolidElement;

export type SourceKind = 'furnitureSources' | 'playerSources';

interface FormSources {
  readonly box: WiredBox;
  readonly controls: WiredControls;
  readonly picking: RoomPicking;
}

const PART_SEPARATOR = '\t';
const WORD_BITS = 32;
const WORD_RANGE = 2 ** WORD_BITS;

const replaceAt = <Value>(values: readonly Value[], position: number, value: Value): readonly Value[] =>
  values.map((previous, place) => (place === position ? value : previous));

export class WiredForm {
  readonly box: WiredBox;
  readonly controls: WiredControls;
  readonly picking: RoomPicking;
  readonly settings: Accessor<WiredSettings>;
  readonly variables: Accessor<ReadonlyMap<string, WiredVariable>>;
  readonly #setSettings: Setter<WiredSettings>;
  readonly #furnitureSlots: Accessor<readonly number[]>;
  readonly #setFurnitureSlots: Setter<readonly number[]>;

  constructor({ box, controls, picking }: FormSources) {
    const [settings, setSettings] = createSignal(box.settings);
    const [furnitureSlots, setFurnitureSlots] = createSignal<readonly number[]>([], { ownedWrite: true });
    this.box = box;
    this.controls = controls;
    this.picking = picking;
    this.settings = settings;
    this.variables = followSource(controls.wired, ({ variables }) => variables);
    this.#setSettings = setSettings;
    this.#furnitureSlots = furnitureSlots;
    this.#setFurnitureSlots = setFurnitureSlots;
  }

  readonly change = (change: Partial<WiredSettings>): void => this.#update(() => change);

  readNumber(position: number): number {
    return this.settings().numbers[position] ?? 0;
  }

  writeNumber(position: number, value: number): void {
    this.#update(({ numbers }) => ({ numbers: replaceAt(numbers, position, value) }));
  }

  readLong(highPosition: number, lowPosition: number): number {
    return this.readNumber(highPosition) * WORD_RANGE + (this.readNumber(lowPosition) >>> 0);
  }

  writeLong(highPosition: number, lowPosition: number, value: number): void {
    this.writeNumber(highPosition, Math.floor(value / WORD_RANGE));
    this.writeNumber(lowPosition, Number(BigInt.asIntN(WORD_BITS, BigInt(value))));
  }

  readPart(position: number): string {
    return this.settings().text.split(PART_SEPARATOR)[position] ?? '';
  }

  writePart(position: number, part: string): void {
    this.#update(({ text }) => {
      const parts = text.split(PART_SEPARATOR);
      while (parts.length <= position) parts.push('');
      return { text: replaceAt(parts, position, part).join(PART_SEPARATOR) };
    });
  }

  readVariable(slot: number): string {
    return this.settings().variableIds[slot] ?? NO_VARIABLE;
  }

  writeVariable(slot: number, id: string): void {
    this.#update(({ variableIds }) => ({ variableIds: replaceAt(variableIds, slot, id) }));
  }

  readSource(kind: SourceKind, slot: number): number {
    return this.settings()[kind][slot] ?? 0;
  }

  writeSource(kind: SourceKind, slot: number, source: number): void {
    this.#update((settings) => ({ [kind]: replaceAt(settings[kind], slot, source) }));
  }

  readonly showFurnitureSlot = (slot: number): (() => void) => {
    this.#setFurnitureSlots((slots) => [...slots, slot]);
    return () => this.#setFurnitureSlots((slots) => slots.toSpliced(slots.indexOf(slot), 1));
  };

  showsFurnitureSource(source: number): boolean {
    return this.#furnitureSlots().some((slot) => this.readSource('furnitureSources', slot) === source);
  }

  togglePick(list: PickList, furniture: FurnitureReference): void {
    const { canPickWalls, mostPicks } = this.box;
    if (furniture.kind === 'wall' && !canPickWalls) return;
    const pick = writePick(furniture);
    this.#update(({ [list]: picks }) => {
      if (picks.includes(pick)) return { [list]: picks.filter((picked) => picked !== pick) };
      return picks.length < mostPicks ? { [list]: [...picks, pick] } : {};
    });
  }

  #update(change: (settings: WiredSettings) => Partial<WiredSettings>): void {
    this.#setSettings((settings) => ({ ...settings, ...change(settings) }));
    if (this.controls.wired.reply) this.controls.wired.answer(undefined);
  }
}
