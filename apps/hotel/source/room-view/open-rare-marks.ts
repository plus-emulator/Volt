import type { AvatarMarks, RoomScene } from '@volt/scene';
import type { Player, Room, RoomChange } from '@volt/world';

interface RareMarkSources {
  readonly scene: RoomScene;
  readonly room: Room;
  readonly player: Player;
  readonly loadRareMarks: () => Promise<AvatarMarks>;
}

export const openRareMarksWhenNeeded = ({ loadRareMarks, player, room, scene }: RareMarkSources): void => {
  let isOpened = false;
  const open = async (firstChange: RoomChange | undefined): Promise<void> => {
    if (isOpened) return;
    isOpened = true;
    const [{ showRareMarks }, marks] = await Promise.all([import('./rare-mark-view.ts'), loadRareMarks()]);
    showRareMarks({ scene, room, player, marks, firstChange });
  };
  const hasIgnoredVisitor = (): boolean =>
    room.avatars.values().some(({ accountId, kind }) => kind === 'player' && player.ignoredIds.has(accountId));
  const openForIgnored = (): void => {
    if (!isOpened && player.ignoredIds.size > 0 && hasIgnoredVisitor()) void open(undefined);
  };
  player.subscribe(openForIgnored);
  room.subscribe((change) => {
    if (change.kind === 'avatar') openForIgnored();
    if (change.kind === 'number' || change.kind === 'experience') void open(change);
  });
};
