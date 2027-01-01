import { disguiseHolders } from '@volt/hotel/wired-view.ts';
import { Disguises, STEP_MILLISECONDS } from '@volt/world';
import type { BenchmarkStage } from './benchmark-stage.ts';
import type { DrawCosts } from './draw-probe.ts';
import { pickFurniture } from './furniture-models.ts';
import { mapInOrder } from './map-in-order.ts';
import { planRoom, type RoomPlan } from './plan-room.ts';
import { readHeapBytes } from './read-heap-bytes.ts';
import { recordFrames, wait } from './record-frames.ts';
import { Walkers } from './walkers.ts';

const TRIAL_MILLISECONDS = 8000;
const WARM_UP_MILLISECONDS = 500;
const DRAG_WIDTH = 300;
const DRAG_HEIGHT = 200;
const DRAG_MILLISECONDS_PER_RADIAN = 400;
const SWEEP_MILLISECONDS_PER_RADIAN = 300;
const MILLISECONDS_BETWEEN_SWITCHES = 100;
const FIRST_CHANGING_SEED = 10;
const CHANGING_ROOM_COUNT = 3;
const ROOM_TOURS = 4;

export interface TrialResult extends DrawCosts {
  readonly name: string;
  readonly frameTimes: readonly number[];
  readonly openingTimes: readonly number[];
  readonly heapBytes: number | undefined;
}

type Recording = Omit<TrialResult, 'name'>;

export interface Trial {
  readonly name: string;
  readonly run: (stage: BenchmarkStage) => Promise<Recording>;
}

interface Activity {
  readonly play?: () => Promise<void>;
  readonly onFrame?: (elapsedMilliseconds: number) => void;
}

const SMALL_ROOM = planRoom({ seed: 1, size: 8, furnishedShare: 0.5, furniture: pickFurniture(), avatarCount: 1 });
const FULL_ROOM = planRoom({ seed: 2, size: 24, furnishedShare: 0.85, furniture: pickFurniture(), avatarCount: 20 });
const CROWDED_ROOM = planRoom({
  seed: 3,
  size: 20,
  furnishedShare: 0.15,
  furniture: pickFurniture(),
  avatarCount: 50,
  dancerCount: 20,
});
const LARGE_ROOM = planRoom({
  seed: 4,
  size: 52,
  furnishedShare: 0.9,
  furniture: pickFurniture(),
  avatarCount: 50,
});
const CHANGING_ROOMS = Array.from({ length: CHANGING_ROOM_COUNT }, (_room, share) =>
  planRoom({
    seed: FIRST_CHANGING_SEED + share,
    size: 14,
    furnishedShare: 0.6,
    furniture: pickFurniture(share, CHANGING_ROOM_COUNT),
    avatarCount: 8,
  }),
);

const record = async (
  stage: BenchmarkStage,
  { onFrame, play = () => wait(TRIAL_MILLISECONDS) }: Activity = {},
): Promise<Omit<Recording, 'openingTimes'>> => {
  await wait(WARM_UP_MILLISECONDS);
  stage.probe.restart();
  const frameTimes = await recordFrames(play, onFrame);
  return { ...stage.probe.costs, frameTimes, heapBytes: readHeapBytes() };
};

const rest = async (stage: BenchmarkStage, plan: RoomPlan): Promise<Recording> => {
  const openingTimes = [await stage.openRoom(plan)];
  return { ...(await record(stage)), openingTimes };
};

const drag = async (stage: BenchmarkStage): Promise<Recording> => {
  const recording = await record(stage, {
    onFrame: (elapsedMilliseconds) => {
      const angle = elapsedMilliseconds / DRAG_MILLISECONDS_PER_RADIAN;
      const distance = { x: DRAG_WIDTH * Math.sin(angle), y: DRAG_HEIGHT * Math.sin(angle / 2) };
      stage.canvas.panFrom({ x: 0, y: 0 }, distance);
    },
  });
  return { ...recording, openingTimes: [] };
};

const startWalking = ({ probe, room }: BenchmarkStage, { freeTiles }: RoomPlan): (() => void) => {
  const walkers = new Walkers(room, freeTiles);
  const step = (): void => probe.measure(() => walkers.step(performance.now()));
  step();
  const timer = setInterval(step, STEP_MILLISECONDS);
  return () => clearInterval(timer);
};

const crowd = async (stage: BenchmarkStage): Promise<Recording> => {
  const openingTimes = [await stage.openRoom(CROWDED_ROOM)];
  const stopWalking = startWalking(stage, CROWDED_ROOM);
  const recording = await record(stage);
  stopWalking();
  return { ...recording, openingTimes };
};

const startSwitching = ({ probe, room }: BenchmarkStage, { floorFurniture }: RoomPlan): (() => void) => {
  let switchCount = 0;
  const switchNext = (): void => {
    const { id = 0 } = floorFurniture[switchCount % floorFurniture.length] ?? {};
    const state = room.floorFurniture.get(id)?.state === '0' ? '1' : '0';
    switchCount += 1;
    probe.measure(() => room.changeFloorFurniture(id, { state }));
  };
  const timer = setInterval(switchNext, MILLISECONDS_BETWEEN_SWITCHES);
  return () => clearInterval(timer);
};

const pulse = ({ canvas, room }: BenchmarkStage): void => {
  const disguises = new Disguises(room);
  disguiseHolders(canvas, disguises);
  const highlight = { style: 'outline', color: 0xffffff, strength: 100, isPulsing: true, easing: 'instant' } as const;
  disguises.highlight([{ kind: 'floor', id: 1 }], highlight, performance.now());
};

const changeLargeRoom = async (stage: BenchmarkStage): Promise<Recording> => {
  const openingTimes = [await stage.openRoom(LARGE_ROOM)];
  const { element, scene } = stage.canvas;
  const { height, left, top, width } = element.getBoundingClientRect();
  pulse(stage);
  const stopWalking = startWalking(stage, LARGE_ROOM);
  const stopSwitching = startSwitching(stage, LARGE_ROOM);
  const recording = await record(stage, {
    onFrame: (elapsedMilliseconds) => {
      const angle = elapsedMilliseconds / SWEEP_MILLISECONDS_PER_RADIAN;
      const clientX = left + (width * (1 + Math.sin(angle))) / 2;
      const clientY = top + (height * (1 + Math.sin(angle / 2))) / 2;
      scene.pointer.pointAt(stage.canvas.locatePointer({ clientX, clientY }));
    },
  });
  scene.pointer.pointAt(undefined);
  stopWalking();
  stopSwitching();
  return { ...recording, openingTimes };
};

const changeRooms = async (stage: BenchmarkStage): Promise<Recording> => {
  const tours = Array.from({ length: ROOM_TOURS }, () => CHANGING_ROOMS).flat();
  let openingTimes: readonly number[] = [];
  const recording = await record(stage, {
    play: async () => {
      openingTimes = await mapInOrder(tours, (plan) => stage.openRoom(plan));
    },
  });
  return { ...recording, openingTimes };
};

export const TRIALS: readonly Trial[] = [
  { name: 'Small room at rest', run: (stage) => rest(stage, SMALL_ROOM) },
  { name: 'Full room at rest', run: (stage) => rest(stage, FULL_ROOM) },
  { name: 'Full room being dragged', run: drag },
  { name: 'Crowd walking and dancing', run: crowd },
  { name: 'Changing rooms', run: changeRooms },
  { name: 'Large room with changes', run: changeLargeRoom },
];
