import { PLAYER_HOLDER, readPick, ROOM_HOLDER, type WiredSubject } from '@volt/world';
import { createMemo } from 'solid-js';
import type { WiredMenuControls } from '../wired-menu-controls.ts';

export type SubjectNamer = (subject: WiredSubject) => string;

export const createSubjectNamer = ({ loadDescriber, room }: WiredMenuControls): SubjectNamer => {
  const describer = createMemo(() => loadDescriber());
  return ({ holder, objectId }) => {
    if (holder === ROOM_HOLDER) return 'This room';
    if (holder === PLAYER_HOLDER) return room.avatars.get(objectId)?.name ?? 'An avatar that left';
    const reference = readPick(objectId);
    const furniture = room.findFurniture(reference);
    return furniture ? describer()({ kind: reference.kind, typeId: furniture.typeId }).title : 'Furniture that is gone';
  };
};
