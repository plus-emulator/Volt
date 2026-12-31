import { type Accessor, createSignal } from 'solid-js';
import { isFrame, type PhotoLayer } from './develop-photo.ts';

export interface PhotoEdit {
  readonly layers: Accessor<readonly PhotoLayer[]>;
  readonly chosen: Accessor<PhotoLayer | undefined>;
  readonly isCrowded: Accessor<boolean>;
  readonly isZoomed: Accessor<boolean>;
  readonly toggleZoom: () => void;
  readonly choose: (layer: PhotoLayer) => void;
  readonly stopChoosing: () => void;
  readonly changeStrength: (strength: number) => void;
  readonly remove: (name: string) => void;
  readonly forgetCrowding: () => void;
}

const MOST_LAYERS = 8;
const FIRST_STRENGTH = 0.5;

const sortLayers = (layers: readonly PhotoLayer[]): readonly PhotoLayer[] =>
  layers.toSorted((one, other) => one.effect.position - other.effect.position);

export const createPhotoEdit = (): PhotoEdit => {
  const strengths = new Map<string, number>();
  const [layers, setLayers] = createSignal<readonly PhotoLayer[]>([]);
  const [chosenName, setChosenName] = createSignal('');
  const [isZoomed, setIsZoomed] = createSignal(false);
  const [isCrowded, setIsCrowded] = createSignal(false);
  const chosen = () => layers().find(({ effect }) => effect.name === chosenName());
  const isUsed = ({ effect }: PhotoLayer) => layers().some((layer) => layer.effect.name === effect.name);
  const findKept = ({ effect }: PhotoLayer) =>
    isFrame(effect) ? layers().filter((layer) => !isFrame(layer.effect)) : layers();
  const findStrength = ({ effect }: PhotoLayer) =>
    isFrame(effect) ? 1 : (strengths.get(effect.name) ?? FIRST_STRENGTH);
  const choose = (layer: PhotoLayer): void => {
    if (!isUsed(layer)) {
      const kept = findKept(layer);
      if (kept.length >= MOST_LAYERS) {
        setIsCrowded(true);
        return;
      }
      setLayers(sortLayers([...kept, { ...layer, strength: findStrength(layer) }]));
    }
    setChosenName(layer.effect.name);
  };
  return {
    layers,
    chosen,
    isCrowded,
    isZoomed,
    toggleZoom: () => void setIsZoomed((isShown) => !isShown),
    choose,
    stopChoosing: () => void setChosenName(''),
    changeStrength: (strength) => {
      strengths.set(chosenName(), strength);
      setLayers((current) =>
        current.map((layer) => (layer.effect.name === chosenName() ? { ...layer, strength } : layer)),
      );
    },
    remove: (name) => {
      setLayers((current) => current.filter(({ effect }) => effect.name !== name));
    },
    forgetCrowding: () => void setIsCrowded(false),
  };
};
