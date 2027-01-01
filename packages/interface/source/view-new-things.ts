import type { NewThingId, NewThingKind } from '@volt/world';
import { type Accessor, createMemo, onCleanup } from 'solid-js';
import { followSource } from './follow-source.ts';
import type { NewThingsControls } from './new-things-controls.ts';

export interface NewThingsView {
  readonly newIds: Accessor<ReadonlySet<NewThingId>>;
  readonly firstIds: Accessor<ReadonlySet<NewThingId>>;
  readonly markSeen: (ids: readonly NewThingId[]) => void;
}

const NOTHING: ReadonlySet<NewThingId> = new Set();

export const viewNewThings = (
  { commands: { markSeen }, newThings }: NewThingsControls,
  kind: NewThingKind,
): NewThingsView => {
  onCleanup(() => markSeen(kind));
  const newIds = followSource(newThings, () => newThings.findIds(kind));
  const firstIds = createMemo((shown: ReadonlySet<NewThingId> = NOTHING) =>
    newIds().isSubsetOf(shown) ? shown : shown.union(newIds()),
  );
  return { newIds, firstIds, markSeen: (ids) => markSeen(kind, ids) };
};
