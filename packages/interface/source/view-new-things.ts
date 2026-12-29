import type { NewThingId, NewThingKind } from '@volt/world';
import { type Accessor, onCleanup } from 'solid-js';
import { followSource } from './follow-source.ts';
import type { NewThingsControls } from './new-things-controls.ts';

export const viewNewThings = (
  { markSeen, newThings }: NewThingsControls,
  kind: NewThingKind,
): Accessor<ReadonlySet<NewThingId>> => {
  onCleanup(() => markSeen(kind));
  return followSource(newThings, () => newThings.findIds(kind));
};
