import type { Announcements } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const PAIRED = 0;

export const applyPairingPacket = createPanelApplier<Announcements>({
  teleportersPaired: (announcements, { outcome }) =>
    announcements.add({ kind: 'teleportersPaired', isPaired: outcome === PAIRED }),
});
