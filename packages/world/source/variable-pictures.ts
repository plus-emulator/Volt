import { type HolderReference, nameHolder } from './holder.ts';
import type { Room } from './room.ts';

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
  readonly lowest: number;
  readonly highest: number;
  readonly options: PictureOptions;
}

export interface PictureValue {
  readonly name: string;
  readonly pictureId: number;
  readonly holder: HolderReference;
  readonly isFirst: boolean;
  readonly value: number;
  readonly range: readonly number[];
  readonly options: PictureOptions;
}

export interface ShownPicture extends PictureValue {
  readonly picture: VariablePicture;
  readonly shownUntil: number;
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

export class VariablePictures {
  readonly #listeners = new Set<() => void>();
  readonly #pictures = new Map<number, VariablePicture>();
  readonly #values = new Map<string, PictureValue & { readonly shownUntil: number }>();
  #piles: readonly PicturePile[] = [];

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared' || this.#pictures.size === 0) return;
      this.#pictures.clear();
      this.#values.clear();
      this.#pile();
    });
  }

  get piles(): readonly PicturePile[] {
    return this.#piles;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  list(pictures: readonly VariablePicture[]): void {
    for (const picture of pictures) this.#pictures.set(picture.id, picture);
    this.#pile();
  }

  remove(ids: readonly number[]): void {
    for (const id of ids) this.#pictures.delete(id);
    for (const { name, pictureId } of this.#values.values()) {
      if (!this.#pictures.has(pictureId)) this.#values.delete(name);
    }
    this.#pile();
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
    }
    this.#pile();
  }

  removeValues(names: readonly string[]): void {
    for (const name of names) this.#values.delete(name);
    this.#pile();
  }

  #pile(): void {
    const shown = [...this.#values.values()].flatMap((value): readonly ShownPicture[] => {
      const picture = this.#pictures.get(value.pictureId);
      return picture ? [{ ...value, picture }] : [];
    });
    const piles = Map.groupBy(shown, ({ holder }) => nameHolder(holder));
    this.#piles = [...piles].flatMap(([name, pictures]) =>
      pictures.slice(0, 1).map(({ holder }) => ({
        name,
        holder,
        pictures: pictures.toSorted((left, right) => readOrder(right) - readOrder(left)),
      })),
    );
    for (const listener of this.#listeners) listener();
  }
}
