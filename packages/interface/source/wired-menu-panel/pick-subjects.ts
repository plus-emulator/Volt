import { FURNITURE_HOLDER, PLAYER_HOLDER, type WiredSubject, writePick } from '@volt/world';
import type { RoomPicking } from '../room-picking.ts';

export const pickSubjects = (picking: RoomPicking, onPick: (subject: WiredSubject) => void): (() => void) => {
  const stopFurniture = picking.pickFurniture((furniture) =>
    onPick({ holder: FURNITURE_HOLDER, objectId: writePick(furniture) }),
  );
  const stopAvatars = picking.pickAvatar((roomIndex) => onPick({ holder: PLAYER_HOLDER, objectId: roomIndex }));
  return () => {
    stopFurniture();
    stopAvatars();
  };
};
