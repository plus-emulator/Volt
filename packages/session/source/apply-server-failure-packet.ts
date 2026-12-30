import type { Announcements } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface FailureWorld {
  readonly announcements: Announcements;
}

export const applyServerFailurePacket = createPanelApplier<FailureWorld>({
  serverFailed: ({ announcements }, { errorCode }) => announcements.add({ kind: 'serverFailed', errorCode }),
});
