import {
  type BullyReportOutcome,
  detachHelp,
  endHelp,
  hearHelp,
  type HelpDesk,
  type HelpEnd,
  receiveInvitation,
  type Reports,
  showTyping,
  type SoundCues,
  startHelp,
} from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { readRequestKind } from './help-request-types.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readPendingCase } from './read-pending-case.ts';

interface HelpWorld {
  readonly helpDesk: HelpDesk;
  readonly reports: Reports;
  readonly soundCues: SoundCues;
}

export const HELP_REQUESTED_SOUND = 'sound_guide_help_requested';

const ENDS: Readonly<Record<number, HelpEnd>> = { 1: 'byAsker', 2: 'byGuide' };
const REFUSED = 1;
const TOO_FEW_GUARDIANS = 2;
const TOO_FEW_VOTES = 3;
const INVALID_REPORT = 2;
const REPORT_REFUSALS: Readonly<Record<number, BullyReportOutcome>> = { 2: 'blocked', 3: 'tooSoon' };

const failHelp = ({ helpDesk, reports }: HelpWorld, reason: number): void => {
  const { stage } = helpDesk;
  if (reason === TOO_FEW_GUARDIANS || reason === TOO_FEW_VOTES) {
    reports.receiveAnswer('undecided');
  } else if (reason === REFUSED) {
    helpDesk.enter({ kind: 'refused', isTour: stage?.kind === 'waiting' && stage.request.kind !== 'question' });
  } else {
    helpDesk.enter({ kind: 'failed' });
  }
};

export const applyHelpPacket = createPanelApplier<HelpWorld>({
  dutyChanged: ({ helpDesk }, duty) => helpDesk.changeDuty(duty),
  helpAttached: ({ helpDesk, soundCues }, { isGuide, requestType, text, waitSeconds }, now) => {
    const request = { kind: readRequestKind(requestType), text };
    if (isGuide) {
      helpDesk.enter({ kind: 'offered', request, answerBy: addSeconds(now, waitSeconds) });
      soundCues.give({ kind: 'hotelSound', name: HELP_REQUESTED_SOUND });
    } else helpDesk.enter({ kind: 'waiting', request, waitSeconds });
  },
  helpStarted: ({ helpDesk }, { asker, guide }) => helpDesk.change((stage) => startHelp(stage, asker, guide)),
  helpMessageReceived: ({ helpDesk }, { senderId, text }) =>
    helpDesk.change((stage) => hearHelp(stage, text, senderId)),
  helpPartnerTyped: ({ helpDesk }, { isTyping }) => helpDesk.change((stage) => showTyping(stage, isTyping)),
  helpInvitationSent: ({ helpDesk }, { roomId, roomName }) =>
    helpDesk.change((stage) => receiveInvitation(stage, roomId, roomName)),
  helpEnded: ({ helpDesk }, { endedBy }) => helpDesk.change((stage) => endHelp(stage, ENDS[endedBy] ?? 'interrupted')),
  helpDetached: ({ helpDesk }) => helpDesk.change(detachHelp),
  helpFailed: (world, { reason }) => failHelp(world, reason),
  bullyReportJudged: ({ reports }, { verdict }) =>
    reports.receiveAnswer(verdict === INVALID_REPORT ? 'invalid' : 'valid'),
  pendingCaseChecked: ({ helpDesk, reports }, packet) => {
    helpDesk.showPendingCase(readPendingCase(packet));
    const refusal = REPORT_REFUSALS[packet.answer.status];
    if (refusal) reports.receiveAnswer(refusal);
  },
});
