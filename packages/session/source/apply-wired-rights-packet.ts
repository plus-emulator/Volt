import type { Wired } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyWiredRightsPacket = createApplier<Wired>({
  wiredPermissions: (wired, permissions) => wired.allow(permissions),
});
