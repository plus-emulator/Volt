import type { PluginApi, RoomThings, RoomWatcher } from '@volt/plugin-api';
import type { Room, RoomChange, Speech } from '@volt/world';
import type { PluginRun } from './plugin-run.ts';

type ThingMaps = { readonly [Kind in keyof RoomThings]: ReadonlyMap<number, RoomThings[Kind]> };

const readChangedId = (change: RoomChange, kind: keyof RoomThings): number | undefined => {
  if (change.kind === 'avatar') return kind === 'avatar' ? change.roomIndex : undefined;
  if (change.kind !== 'furniture') return undefined;
  return `${change.furniture.kind}Furniture` === kind ? change.furniture.id : undefined;
};

const watchRoom = <Kind extends keyof RoomThings>(
  room: Room,
  kind: Kind,
  { onChange, onRemove }: RoomWatcher<RoomThings[Kind]>,
): (() => void) => {
  const maps: ThingMaps = {
    avatar: room.avatars,
    floorFurniture: room.floorFurniture,
    wallFurniture: room.wallFurniture,
  };
  const things = maps[kind];
  const knownIds = new Set<number>();
  const follow = (id: number): void => {
    const thing = things.get(id);
    if (thing) {
      knownIds.add(id);
      onChange(thing);
    } else if (knownIds.delete(id)) onRemove?.(id);
  };
  for (const id of things.keys()) follow(id);
  return room.subscribe((change) => {
    if (change.kind === 'cleared') for (const id of knownIds) follow(id);
    const changedId = readChangedId(change, kind);
    if (changedId !== undefined) follow(changedId);
  });
};

const watchSpeech = (room: Room, onSpeak: (speech: Speech) => void): (() => void) =>
  room.subscribe((change) => {
    if (change.kind === 'speech') onSpeak(change.speech);
  });

export const createPluginWatchers = (run: PluginRun, room: Room): Pick<PluginApi, 'watchRoom' | 'watchSpeech'> => ({
  watchRoom: (kind, { onChange, onRemove }) =>
    run.keep(
      watchRoom(room, kind, {
        onChange: run.protect(onChange),
        ...(onRemove && { onRemove: run.protect(onRemove) }),
      }),
    ),
  watchSpeech: (onSpeak) => run.keep(watchSpeech(room, run.protect(onSpeak))),
});
