import { type HolderReference, nameHolder } from './holder.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

type PictureOptions = ReadonlyMap<string, string>;

export interface VariablePicture {
  readonly id: number;
  readonly moment: 'always' | 'whenChanged' | 'whenPointedAt';
  readonly changeKinds: number;
  readonly isShownWhenPointedAt: boolean;
  readonly milliseconds: number;
  readonly color: number;
  readonly size: number;
  readonly shape: number;
  readonly lowest: bigint;
  readonly highest: bigint;
  readonly options: PictureOptions;
}

export interface PictureValue {
  readonly name: string;
  readonly pictureId: number;
  readonly holder: HolderReference;
  readonly isFirst: boolean;
  readonly value: bigint;
  readonly range: readonly bigint[];
  readonly options: PictureOptions;
}

interface TimedValue extends PictureValue {
  readonly shownUntil: number;
}

export interface ShownPicture extends TimedValue {
  readonly picture: VariablePicture;
}

export interface PicturePile {
  readonly name: string;
  readonly holder: HolderReference;
  readonly pictures: readonly ShownPicture[];
}

const CHANGE_KINDS = { created: 1, raised: 2, lowered: 4, repeated: 8 };

const findChangeKind = (previous: PictureValue | undefined, { value }: PictureValue): number => {
  if (!previous) return CHANGE_KINDS.created;
  if (value === previous.value) return CHANGE_KINDS.repeated;
  return value > previous.value ? CHANGE_KINDS.raised : CHANGE_KINDS.lowered;
};

const readOrder = ({ picture }: ShownPicture): number => Number(picture.options.get('stack_order') ?? 0);

export class VariablePictures extends Subscribable {
  readonly #pictures = new Map<number, VariablePicture>();
  readonly #values = new Map<string, TimedValue>();
  readonly #valueNamesByHolder = new Map<string, Set<string>>();
  readonly #pilesByHolder = new Map<string, PicturePile>();
  #piles: readonly PicturePile[] = [];

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.remove([...this.#pictures.keys()]);
    });
  }

  get piles(): readonly PicturePile[] {
    return this.#piles;
  }

  list(pictures: readonly VariablePicture[]): void {
    for (const picture of pictures) this.#pictures.set(picture.id, picture);
    this.#pile([...this.#values.values()].filter(({ pictureId }) => pictures.some(({ id }) => id === pictureId)));
  }

  remove(ids: readonly number[]): void {
    for (const id of ids) this.#pictures.delete(id);
    const lostValues = [...this.#values.values()].filter(({ pictureId }) => !this.#pictures.has(pictureId));
    this.removeValues(lostValues.map(({ name }) => name));
  }

  changeValues(values: readonly PictureValue[], now: number): void {
    for (const value of values) {
      const previous = this.#values.get(value.name);
      const picture = this.#pictures.get(value.pictureId);
      const isNews = !value.isFirst && picture && (picture.changeKinds & findChangeKind(previous, value)) !== 0;
      this.#values.set(value.name, {
        ...value,
        shownUntil: isNews ? now + picture.milliseconds : (previous?.shownUntil ?? 0),
      });
      const holderName = nameHolder(value.holder);
      const valueNames = this.#valueNamesByHolder.get(holderName) ?? new Set();
      this.#valueNamesByHolder.set(holderName, valueNames.add(value.name));
    }
    this.#pile(values);
  }

  removeValues(names: readonly string[]): void {
    const removedValues = names.flatMap((name) => this.#values.get(name) ?? []);
    for (const { holder, name } of removedValues) {
      const holderName = nameHolder(holder);
      const valueNames = this.#valueNamesByHolder.get(holderName);
      this.#values.delete(name);
      valueNames?.delete(name);
      if (valueNames?.size === 0) this.#valueNamesByHolder.delete(holderName);
    }
    this.#pile(removedValues);
  }

  #pile(changedValues: readonly PictureValue[]): void {
    if (changedValues.length === 0) return;
    for (const { holder } of changedValues) {
      const name = nameHolder(holder);
      const pictures = this.#listShown(name);
      if (pictures.length > 0) this.#pilesByHolder.set(name, { name, holder, pictures });
      else this.#pilesByHolder.delete(name);
    }
    this.#piles = [...this.#pilesByHolder.values()];
    this.announce();
  }

  #listShown(holderName: string): readonly ShownPicture[] {
    const shown: ShownPicture[] = [];
    for (const name of this.#valueNamesByHolder.get(holderName) ?? []) {
      const value = this.#values.get(name);
      const picture = value && this.#pictures.get(value.pictureId);
      if (picture) shown.push({ ...value, picture });
    }
    return shown.toSorted((left, right) => readOrder(right) - readOrder(left));
  }
}
