import type { CinematicOrder } from '@volt/protocol';
import type { Cinematic, DarknessOrder, Easing, HolderReference, ScreenEffectName } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

type OrderApplier = (cinematic: Cinematic, numbers: readonly number[], options: OrderOptions) => void;

interface OrderOptions {
  readonly text: string;
  readonly now: number;
}

const HOLDER_KINDS: ReadonlyMap<number, HolderReference['kind']> = new Map([
  [10, 'floor'],
  [20, 'wall'],
  [100, 'avatar'],
]);
const EASINGS: readonly Easing[] = ['instant', 'even', 'slowStart', 'slowEnd', 'slowEnds'];
const EFFECTS: ReadonlyMap<number, ScreenEffectName> = new Map([
  [0, 'damage'],
  [1, 'poison'],
  [2, 'dizziness'],
  [3, 'flash'],
  [4, 'healing'],
  [5, 'shock'],
  [6, 'lowHealth'],
  [9, 'blur'],
]);
const CLEARING_EFFECT = 8;
const STAYING_EFFECTS: ReadonlySet<number> = new Set([1, 2, 6, 9]);
const SHORTEST_EFFECT_MILLISECONDS = 1000;
const LONGEST_EFFECT_MILLISECONDS = 60_000;
const DARKNESS_EDGES = [0.88, 0.25, 0];
const LIT_HOLDERS: readonly DarknessOrder['litHolders'][] = ['none', 'none', 'target', 'near'];
const FAST_DARKNESS_MILLISECONDS = 200;
const SLOW_DARKNESS_MILLISECONDS = 1000;
const NO_HOLDER = -1;
const HUNDREDTHS = 100;
const THOUSANDTHS = 1000;
const SMALLEST_ZOOM = 50;
const LARGEST_ZOOM = 1600;
const STRONGEST_SHAKE = 20;

const clamp = (value: number, smallest: number, largest: number): number =>
  Math.min(Math.max(value, smallest), largest);

const readZoom = (hundredths: number): number => clamp(hundredths, SMALLEST_ZOOM, LARGEST_ZOOM) / HUNDREDTHS;

const readEffectMilliseconds = (type: number, milliseconds: number): number =>
  milliseconds === 0 && STAYING_EFFECTS.has(type)
    ? 0
    : clamp(milliseconds, SHORTEST_EFFECT_MILLISECONDS, LONGEST_EFFECT_MILLISECONDS);

const readHolder = (category = 0, id = 0): HolderReference => ({ kind: HOLDER_KINDS.get(category) ?? 'floor', id });

const stop: OrderApplier = (cinematic, [zoomMilliseconds = 0, hasClearing], { now }) => {
  cinematic.stop(zoomMilliseconds, now);
  if (!hasClearing) return;
  cinematic.clearEffects(now);
  cinematic.lighten(FAST_DARKNESS_MILLISECONDS, now);
};

const start: OrderApplier = (cinematic, numbers, { now }) => {
  const [canWalk, canChat, , zoom = HUNDREDTHS, zoomMilliseconds = 0, , canSkip, hasRoomChat] = numbers;
  const [canClickAvatars, canClickFurniture] = numbers.slice(8);
  cinematic.start({
    canWalk: canWalk === 1,
    canChat: canChat === 1 && hasRoomChat === 1,
    canSkip: canSkip === 1,
    canClickAvatars: canClickAvatars === 1,
    canClickFurniture: canClickFurniture === 1,
    hasRoomChat: hasRoomChat === 1,
  });
  cinematic.zoomTo(readZoom(zoom), zoomMilliseconds, now);
};

const showEffect: OrderApplier = (cinematic, [type = 0, givenMilliseconds = 0, percentage = 0, hasShake], { now }) => {
  const name = EFFECTS.get(type);
  const milliseconds = readEffectMilliseconds(type, givenMilliseconds);
  const strength = clamp(percentage, 0, HUNDREDTHS) / HUNDREDTHS;
  if (type === CLEARING_EFFECT) cinematic.clearEffects(now, milliseconds);
  if (name) cinematic.showEffect({ name, milliseconds, strength, hasShake: hasShake === 1 }, now);
};

const readDarkness = (read: (index: number) => number): Omit<DarknessOrder, 'milliseconds'> => ({
  depth: read(1) / HUNDREDTHS,
  radius: read(2),
  isFlat: read(3) > 0,
  litHolders: LIT_HOLDERS[read(3)] ?? 'none',
  edge: DARKNESS_EDGES[read(4)] ?? 0,
  target: read(7) === NO_HOLDER ? undefined : readHolder(read(6), read(7)),
});

const changeDarkness: OrderApplier = (cinematic, numbers, { now }) => {
  const [isOff, , , , , isSlow] = numbers;
  const milliseconds = isSlow === 1 ? SLOW_DARKNESS_MILLISECONDS : FAST_DARKNESS_MILLISECONDS;
  if (isOff === 1) cinematic.lighten(milliseconds, now);
  else cinematic.darken({ ...readDarkness((index) => numbers[index] ?? 0), milliseconds }, now);
};

const move: OrderApplier = (cinematic, [milliseconds = 0, easing = 1, x = 0, y = 0, z = 0, category, id], { now }) =>
  cinematic.aimAt({
    kind: 'move',
    holder: readHolder(category, id),
    position: { x: x / THOUSANDTHS, y: y / THOUSANDTHS, z: z / THOUSANDTHS },
    progress: { from: 0, to: 1, startedAt: now, easing: EASINGS[easing] ?? 'even', milliseconds },
  });

const showSpeechCard: OrderApplier = (cinematic, numbers, { text }) => {
  const [category, id, milliseconds = 0, isTyped, nextMilliseconds = -1, speechId = 0, isOnRight] = numbers;
  cinematic.showSpeechCard({
    speechId,
    speaker: readHolder(category, id),
    text,
    isTyped: isTyped === 1,
    isOnRight: isOnRight === 1,
    closesAfter: milliseconds > 0 ? milliseconds : undefined,
    canContinueAfter: nextMilliseconds >= 0 ? nextMilliseconds : undefined,
  });
};

const ORDER_APPLIERS: ReadonlyMap<number, OrderApplier> = new Map<number, OrderApplier>([
  [70, stop],
  [
    71,
    (cinematic, [milliseconds = 0, strength = 0], { now }) =>
      cinematic.shakeFor(milliseconds, clamp(strength, 0, STRONGEST_SHAKE), now),
  ],
  [72, move],
  [73, (cinematic, [category, id]) => cinematic.aimAt({ kind: 'follow', holder: readHolder(category, id) })],
  [
    74,
    (cinematic, [milliseconds = 0, zoom = HUNDREDTHS], { now }) => cinematic.zoomTo(readZoom(zoom), milliseconds, now),
  ],
  [75, showEffect],
  [76, start],
  [79, changeDarkness],
  [80, showSpeechCard],
  [86, (cinematic, [category, id]) => cinematic.closeSpeechCard(readHolder(category, id))],
]);

const follow = (cinematic: Cinematic, { code, numbers, text }: CinematicOrder, now: number): void =>
  ORDER_APPLIERS.get(code)?.(cinematic, numbers, { text, now });

export const applyCinematicPacket = createPanelApplier<Cinematic>({
  cinematicOrdered: (cinematic, { orders }, now) => {
    for (const order of orders) follow(cinematic, order, now);
  },
});
