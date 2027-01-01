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
import type { RankingDraft } from '../ranking-draft.ts';
import type { WiredControls } from '../wired-controls.ts';
import type { FieldText, TextValues } from '../wired-fields/field-text.ts';
import type { WiredStyle } from '../wired-styles.ts';
import type { WiredTextReader } from '../wired-texts.tsx';
import { type HolderRow, locateSource, type SourceKind, type SourceRow } from './source-rows.ts';

export type WiredField = (props: { readonly form: WiredForm }) => SolidElement;

interface FormSources {
  readonly box: WiredBox;
  readonly controls: WiredControls;
  readonly picking: RoomPicking;
  readonly rows: readonly SourceRow[];
  readonly showRankingDraft: (draft: RankingDraft | undefined) => void;
  readonly style: WiredStyle;
  readonly text: WiredTextReader;
}

const PART_SEPARATOR = '\t';
const WORD_BITS = 32;
const WORD_RANGE = 2 ** WORD_BITS;

export const splitParts = (text: string): readonly string[] => text.split(PART_SEPARATOR);

const replaceAt = <Value>(values: readonly Value[], position: number, value: Value): readonly Value[] =>
  values.map((previous, place) => (place === position ? value : previous));

type FaultReader = () => FieldText | undefined;

export class WiredForm {
  readonly box: WiredBox;
  readonly controls: WiredControls;
  readonly picking: RoomPicking;
  readonly rows: readonly SourceRow[];
  readonly showRankingDraft: (draft: RankingDraft | undefined) => void;
  readonly style: WiredStyle;
  readonly text: (text: FieldText, values?: TextValues) => string;
  readonly settings: Accessor<WiredSettings>;
  readonly revision: Accessor<number>;
  readonly pickList: Accessor<PickList>;
  readonly choosePickList: Setter<PickList>;
  readonly variables: Accessor<ReadonlyMap<string, WiredVariable>>;
  readonly width: Accessor<number | undefined>;
  readonly setWidth: Setter<number | undefined>;
  readonly #setSettings: Setter<WiredSettings>;
  readonly #setRevision: Setter<number>;
  readonly #faults = new Set<FaultReader>();

  constructor({ box, controls, picking, rows, showRankingDraft, style, text }: FormSources) {
    const [settings, setSettings] = createSignal(box.settings);
    const [revision, setRevision] = createSignal(1);
    const [pickList, choosePickList] = createSignal<PickList>('picks');
    const [width, setWidth] = createSignal<number | undefined>(undefined, { ownedWrite: true });
    this.box = box;
    this.width = width;
    this.setWidth = setWidth;
    this.pickList = pickList;
    this.choosePickList = choosePickList;
    this.controls = controls;
    this.picking = picking;
    this.rows = rows;
    this.showRankingDraft = showRankingDraft;
    this.style = style;
    this.text = (title, values) => {
      if (typeof title === 'string') return text(title, values);
      return 'words' in title ? title.words : text(title.key, title.values);
    };
    this.settings = settings;
    this.revision = revision;
    this.variables = followSource(controls.wired, ({ variables }) => variables);
    this.#setSettings = setSettings;
    this.#setRevision = setRevision;
  }

  readonly change = (change: Partial<WiredSettings>): void => this.#update(() => change);

  replace(settings: WiredSettings): void {
    this.change(settings);
    this.#setRevision((revision) => revision + 1);
  }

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

  readParts(): readonly string[] {
    return splitParts(this.settings().text);
  }

  writeParts(parts: readonly string[]): void {
    this.change({ text: parts.join(PART_SEPARATOR) });
  }

  readPart(position: number): string {
    return this.readParts()[position] ?? '';
  }

  writePart(position: number, part: string, partCount = position + 1): void {
    this.#update(({ text }) => {
      const parts = [...splitParts(text)];
      while (parts.length < partCount) parts.push('');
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

  chooseHolder({ holderAt, sameHolderAt, slot }: HolderRow, holder: number): void {
    if (holderAt === undefined) return;
    this.writeNumber(holderAt, holder);
    if (slot !== undefined) this.writeVariable(slot, NO_VARIABLE);
    if (sameHolderAt !== undefined) this.writeNumber(sameHolderAt, 0);
  }

  watchFault(read: FaultReader): () => void {
    this.#faults.add(read);
    return () => {
      this.#faults.delete(read);
    };
  }

  findFault(): FieldText | undefined {
    return [...this.#faults].map((read) => read()).find((fault) => fault !== undefined);
  }

  isRowUsed(row: SourceRow): boolean {
    return row.isUsed?.(this) ?? true;
  }

  usesFurnitureSource(source: number): boolean {
    return this.rows.some((row) => {
      const place = this.isRowUsed(row) ? locateSource(this, row) : undefined;
      return place?.kind === 'furnitureSources' && this.readSource(place.kind, place.slot) === source;
    });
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
