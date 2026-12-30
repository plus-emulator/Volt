import type { Announcements } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

export const applyDiscRefusalPacket = createPanelApplier<Announcements>({
  discRefused: (announcements) => announcements.add({ kind: 'discRefused' }),
});
