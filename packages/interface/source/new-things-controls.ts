import type { NewThingId, NewThingKind, NewThings } from '@volt/world';

interface NewThingsCommands {
  readonly markSeen: (kind: NewThingKind, ids?: readonly NewThingId[]) => void;
}

export interface NewThingsControls {
  readonly newThings: NewThings;
  readonly commands: NewThingsCommands;
}
