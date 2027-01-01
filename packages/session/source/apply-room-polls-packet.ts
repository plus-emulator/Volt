import type { PollQuestion as QuestionEntry, VoteCount } from '@volt/protocol';
import type { PollQuestion, RoomPolls, VoteCounts } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const QUESTION_KINDS: Readonly<Record<number, PollQuestion['kind']>> = { 1: 'single', 2: 'several' };
const YES = '1';
const NO = '0';
const RESULT_MILLISECONDS = 4000;

const readQuestion = ({ category, choices, id, text, type }: QuestionEntry): PollQuestion => ({
  id,
  text,
  kind: QUESTION_KINDS[type] ?? 'text',
  category,
  choices,
  followUps: [],
});

const readCounts = (counts: readonly VoteCount[]): VoteCounts => {
  const countAnswer = (wanted: string): number => counts.find(({ answer }) => answer === wanted)?.count ?? 0;
  return { yes: countAnswer(YES), no: countAnswer(NO) };
};

export const applyRoomPollsPacket = createPanelApplier<RoomPolls>({
  pollOffered: (roomPolls, offer) => roomPolls.offerPoll(offer),
  pollDescribed: (roomPolls, { farewell, isScored, pollId, questions, title }) =>
    roomPolls.openPoll({
      id: pollId,
      title,
      farewell,
      questions: questions.map(({ followUps, question }) => ({
        ...readQuestion(question),
        followUps: isScored ? followUps.map(readQuestion) : [],
      })),
    }),
  quickPollStarted: (roomPolls, { milliseconds, questionId, text }, now) =>
    roomPolls.showQuickPoll({
      questionId,
      text,
      closesAt: now + milliseconds + RESULT_MILLISECONDS,
      isOver: false,
      counts: { yes: 0, no: 0 },
      votes: new Map(),
    }),
  quickPollAnswered: (roomPolls, { accountId, answer, counts }) =>
    roomPolls.countVote(accountId, answer === YES ? 'yes' : 'no', readCounts(counts)),
  quickPollFinished: (roomPolls, { counts }, now) =>
    roomPolls.finishQuickPoll(readCounts(counts), now + RESULT_MILLISECONDS),
});
