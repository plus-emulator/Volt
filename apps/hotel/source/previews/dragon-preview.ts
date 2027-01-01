import type { DragonPreview } from '@volt/interface';
import { Room } from '@volt/world';
import { findStagePosition } from './find-stage-position.ts';
import { poseAvatar } from '../room-view/pose-avatar.ts';
import { type ArtSources, RoomArt } from '../room-view/room-art.ts';
import { RoomCanvas } from '../room-view/room-canvas.ts';

interface Dragon {
  readonly roomIndex: number;
  readonly breedNumber: number;
  readonly rotation: number;
  readonly delay: number;
}

const DRAGON_TYPE = 37;
const DRAGON_TINT = 'ffffff';
const DRAGONS: readonly Dragon[] = [
  { roomIndex: 1, breedNumber: 0, rotation: 2, delay: 0 },
  { roomIndex: 2, breedNumber: 1, rotation: 4, delay: 2 },
];
const ACTS = [
  { posture: 'flm', startsAt: 3, endsAt: 7 },
  { posture: 'eat', startsAt: 11, endsAt: 17 },
];
const STILL_POSTURE = 'std';
const SECONDS_PER_ROUND = 24;
const MILLISECONDS_PER_SECOND = 1000;
const ZOOM = 2;
const FOOT_SHARE = 0.24;

const findPosture = ({ delay }: Dragon, seconds: number): string => {
  const second = (seconds + SECONDS_PER_ROUND - delay) % SECONDS_PER_ROUND;
  return ACTS.find(({ endsAt, startsAt }) => second >= startsAt && second < endsAt)?.posture ?? STILL_POSTURE;
};

const locateFoot = ({ offsetHeight, offsetLeft, offsetTop, offsetWidth }: HTMLElement, stage: HTMLElement) => ({
  x: offsetLeft + offsetWidth / 2 - stage.offsetLeft,
  y: offsetTop + offsetHeight * FOOT_SHARE - stage.offsetTop,
});

export const openDragonPreview = async (
  stage: HTMLElement,
  packages: readonly HTMLElement[],
  artSources: ArtSources,
): Promise<DragonPreview> => {
  const art = new RoomArt(artSources);
  await art.loadPetArt(DRAGON_TYPE);
  const room = new Room();
  const roomCanvas = new RoomCanvas(room, art, { isSeeThrough: true, zoom: ZOOM });
  roomCanvas.element.style.filter = 'none';
  for (const { breedNumber, roomIndex, rotation } of DRAGONS) {
    room.addAvatar({
      ...poseAvatar({ kind: 'pet', figure: `${DRAGON_TYPE} ${breedNumber} ${DRAGON_TINT}` }),
      roomIndex,
      bodyRotation: rotation,
      headRotation: rotation,
    });
  }
  roomCanvas.attachTo(stage);
  const placer = new ResizeObserver(() => {
    for (const [index, element] of packages.entries()) {
      const position = findStagePosition(roomCanvas, locateFoot(element, stage));
      room.changeAvatar(DRAGONS[index]?.roomIndex ?? 0, { position });
    }
  });
  placer.observe(stage);
  let seconds = 0;
  const timer = setInterval(() => {
    seconds += 1;
    for (const dragon of DRAGONS) {
      const petPosture = findPosture(dragon, seconds);
      if (petPosture !== findPosture(dragon, seconds - 1)) room.changeAvatar(dragon.roomIndex, { petPosture });
    }
  }, MILLISECONDS_PER_SECOND);
  return {
    close: () => {
      clearInterval(timer);
      placer.disconnect();
      roomCanvas.close();
    },
  };
};
