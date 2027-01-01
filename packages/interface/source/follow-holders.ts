import { type HolderReference, nameHolder, type Room, type RoomChange } from '@volt/world';
import { type Accessor, createMemo, createSignal, onCleanup } from 'solid-js';

interface FollowedHolders<Shown> {
  readonly kind: 'avatar' | 'furniture';
  readonly find: (holder: HolderReference) => Shown | undefined;
  readonly isSame: (shown: Shown, former: Shown) => boolean;
}

const referTo = (holders: ReadonlyMap<number, unknown>, kind: HolderReference['kind']): readonly HolderReference[] =>
  Array.from(holders.keys(), (id) => ({ kind, id }));

const listHolders = (room: Room, kind: 'avatar' | 'furniture'): readonly HolderReference[] =>
  kind === 'avatar'
    ? referTo(room.avatars, 'avatar')
    : [...referTo(room.floorFurniture, 'floor'), ...referTo(room.wallFurniture, 'wall')];

const findChangedHolder = (change: RoomChange): HolderReference | undefined => {
  if (change.kind === 'avatar') return { kind: 'avatar', id: change.roomIndex };
  return change.kind === 'furniture' ? change.furniture : undefined;
};

export const followHolders = <Shown>(
  room: Room,
  { find, isSame, kind }: FollowedHolders<Shown>,
): Accessor<readonly Shown[]> => {
  const shownHolders = new Map<string, Shown>();
  const [revision, setRevision] = createSignal(0, { ownedWrite: true });
  const update = (holder: HolderReference): void => {
    const name = nameHolder(holder);
    const former = shownHolders.get(name);
    const shown = find(holder);
    if (shown === former || (shown && former && isSame(shown, former))) return;
    if (shown) shownHolders.set(name, shown);
    else shownHolders.delete(name);
    setRevision((count) => count + 1);
  };
  listHolders(room, kind).forEach(update);
  onCleanup(
    room.subscribe((change) => {
      if (change.kind === 'cleared') {
        shownHolders.clear();
        setRevision((count) => count + 1);
        return;
      }
      const holder = change.kind === kind && findChangedHolder(change);
      if (holder) update(holder);
    }),
  );
  return createMemo(() => {
    revision();
    return [...shownHolders.values()];
  });
};
