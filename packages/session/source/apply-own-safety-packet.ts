import type { SentReportEntry } from '@volt/protocol';
import type { AppealState, HiddenWords, OwnSanctions, Reports, SentReport } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface OwnSafetyWorld {
  readonly hiddenWords: HiddenWords;
  readonly ownSanctions: OwnSanctions;
  readonly reports: Reports;
}

const NO_MOMENT = -1;
const WORD_ADDED = 1;
const WORD_REMOVED = 3;
const APPEAL_STATES: readonly AppealState[] = ['none', 'waiting', 'accepted', 'rejected'];

const readMoment = (moment: number): number | undefined => (moment === NO_MOMENT ? undefined : moment);

const readSentReport = (entry: SentReportEntry): SentReport => ({
  ...entry,
  decidedAt: readMoment(entry.decidedAt),
  appealState: APPEAL_STATES[entry.appealState] ?? 'none',
  appealedAt: readMoment(entry.appealedAt),
  appealDecidedAt: readMoment(entry.appealDecidedAt),
});

export const applyOwnSafetyPacket = createPanelApplier<OwnSafetyWorld>({
  sentReportsListed: ({ reports }, packet) => reports.listSent(packet.reports.map(readSentReport)),
  ownSanctionsListed: ({ ownSanctions }, { sanctions }) =>
    ownSanctions.list(
      sanctions.map(({ isOnProbation, nextStep, probationHours, reason }) => ({
        reason,
        probationHours: isOnProbation ? probationHours : undefined,
        nextStep,
      })),
    ),
  hiddenWordsListed: ({ hiddenWords }, { words }) => hiddenWords.replace(words),
  hiddenWordChanged: ({ hiddenWords }, { outcome, word }) => {
    if (outcome === WORD_ADDED) hiddenWords.add(word);
    if (outcome === WORD_REMOVED) hiddenWords.remove(word);
  },
});
