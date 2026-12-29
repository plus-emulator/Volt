import type { NewThingKind, NewThings } from '@volt/world';

export interface NewThingsControls {
  readonly newThings: NewThings;
  readonly markSeen: (kind: NewThingKind) => void;
}
