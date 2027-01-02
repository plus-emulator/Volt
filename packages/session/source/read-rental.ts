import type { Rental } from '@volt/world';
import { addSeconds } from './add-seconds.ts';

export const readRental = (seconds: number, hasStarted = true): Rental | undefined =>
  seconds < 0 ? undefined : { seconds, endsAt: hasStarted ? addSeconds(performance.now(), seconds) : undefined };
