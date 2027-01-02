import type { Club } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyClubPacket = createApplier<Club>({
  clubDescribed: (club, { elapsedDays, minutesLeft }) => club.describe({ minutesLeft, elapsedDays }),
});
