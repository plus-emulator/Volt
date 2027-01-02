import type { PendingCaseCheckedPacket } from '@volt/protocol';
import type { PendingCase } from '@volt/world';
import { addSeconds } from './add-seconds.ts';

const QUESTION = 1;
const BULLY_REPORT = 3;

export const readPendingCase = ({ answer }: PendingCaseCheckedPacket): PendingCase | undefined => {
  const { pendingCase } = answer;
  if (!pendingCase) return undefined;
  const { figure, isGuide, name, requestType, secondsWaited, text } = pendingCase;
  const askedAt = addSeconds(Date.now(), -secondsWaited);
  if (isGuide) return { kind: 'ownCase' };
  if (requestType === QUESTION) return { kind: 'question', askedAt, text };
  return requestType === BULLY_REPORT
    ? { kind: 'bullyReport', askedAt, name, figure, roomName: text }
    : { kind: 'tour' };
};
