import type { Announcements } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface FailureWorld {
  readonly announcements: Announcements;
}

const FIRST_CLOSING_CODE = 1001;
const LAST_CLOSING_CODE = 1019;

const isClosingCode = (errorCode: number): boolean => errorCode >= FIRST_CLOSING_CODE && errorCode <= LAST_CLOSING_CODE;

export const applyServerFailurePacket = createPanelApplier<FailureWorld>({
  serverFailed: ({ announcements }, { errorCode }) => {
    if (!isClosingCode(errorCode)) announcements.add({ kind: 'serverFailed', errorCode });
  },
});
