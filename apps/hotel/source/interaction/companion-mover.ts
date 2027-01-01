import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Avatar, OwnedCompanion, Tile } from '@volt/world';
import { poseAvatar } from '../room-view/pose-avatar.ts';

interface MoverSources {
  readonly session: HotelSession;
  readonly scene: RoomScene;
}

type AvatarCarrier = (avatar: Avatar, place: (tile: Tile) => void) => void;

const ROTATION_COUNT = 8;
const COMPANION_TURN = 2;

export const createCompanionMover = ({ scene, session }: MoverSources, carryAvatar: AvatarCarrier) => {
  const { companions } = session.panelCommands;
  return {
    carry: (companion: OwnedCompanion): void => {
      carryAvatar(poseAvatar(companion), (tile) => companions.place(companion, tile));
    },
    move: (companion: Avatar): void => {
      carryAvatar(companion, (tile) => companions.move(companion, tile, companion.bodyRotation));
      scene.companionCarrier.pointAt(companion.position);
    },
    turn: (companion: Avatar): void => {
      const rotation = (companion.bodyRotation + COMPANION_TURN) % ROTATION_COUNT;
      companions.move(companion, companion.position, rotation);
    },
    pickUp: ({ accountId, kind }: Avatar): void => {
      companions.pickUp({ kind: kind === 'pet' ? 'pet' : 'bot', id: accountId });
    },
  };
};
