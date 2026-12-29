import { type Accessor, createSignal } from 'solid-js';
import { isFrame, type PhotoLayer } from './develop-photo.ts';

export interface PhotoEdit {
  readonly layers: Accessor<readonly PhotoLayer[]>;
  readonly chosen: Accessor<PhotoLayer | undefined>;
  readonly isFull: Accessor<boolean>;
  readonly isZoomed: Accessor<boolean>;
  readonly changeZoom: (isZoomed: boolean) => void;
  readonly choose: (layer: PhotoLayer) => void;
  readonly changeStrength: (strength: number) => void;
  readonly remove: () => void;
}

const MOST_LAYERS = 8;
const FIRST_STRENGTH = 0.5;

const sortLayers = (layers: readonly PhotoLayer[]): readonly PhotoLayer[] =>
  layers.toSorted((one, other) => one.effect.position - other.effect.position);

export const createPhotoEdit = (): PhotoEdit => {
  const [layers, setLayers] = createSignal<readonly PhotoLayer[]>([]);
  const [chosenName, setChosenName] = createSignal('');
  const [isZoomed, changeZoom] = createSignal(false);
  const chosen = () => layers().find(({ effect }) => effect.name === chosenName());
  const isUsed = ({ effect }: PhotoLayer) => layers().some((layer) => layer.effect.name === effect.name);
  const findKept = ({ effect }: PhotoLayer) =>
    isFrame(effect) ? layers().filter((layer) => !isFrame(layer.effect)) : layers();
  const choose = (layer: PhotoLayer): void => {
    if (!isUsed(layer)) {
      const kept = findKept(layer);
      if (kept.length >= MOST_LAYERS) return;
      setLayers(sortLayers([...kept, { ...layer, strength: isFrame(layer.effect) ? 1 : FIRST_STRENGTH }]));
    }
    setChosenName(layer.effect.name);
  };
  return {
    layers,
    chosen,
    isFull: () => layers().length >= MOST_LAYERS,
    isZoomed,
    changeZoom: (isWanted) => void changeZoom(isWanted),
    choose,
    changeStrength: (strength) => {
      setLayers((current) =>
        current.map((layer) => (layer.effect.name === chosenName() ? { ...layer, strength } : layer)),
      );
    },
    remove: () => {
      setLayers((current) => current.filter(({ effect }) => effect.name !== chosenName()));
    },
  };
};
