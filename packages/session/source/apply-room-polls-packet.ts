import type { PollQuestion as QuestionEntry, VoteCount } from '@volt/protocol';
import type { PollQuestion, RoomPolls, VoteCounts } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const QUESTION_KINDS: Readonly<Record<number, PollQuestion['kind']>> = { 1: 'single', 2: 'several' };
const YES = '1';
const NO = '0';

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

const ROOM_POLLS_PACKET_APPLIERS: PacketAppliers<RoomPolls> = {
  pollOffered: (roomPolls, offer) => roomPolls.offerPoll(offer),
  pollDescribed: (roomPolls, { farewell, pollId, questions, title }) =>
    roomPolls.openPoll({
      id: pollId,
      title,
      farewell,
      questions: questions.map(({ followUps, question }) => ({
        ...readQuestion(question),
        followUps: followUps.map(readQuestion),
      })),
    }),
  quickPollStarted: (roomPolls, { milliseconds, questionId, text }) =>
    roomPolls.showQuickPoll({
      questionId,
      text,
      endsAt: Date.now() + milliseconds,
      counts: { yes: 0, no: 0 },
      votes: new Map(),
    }),
  quickPollAnswered: (roomPolls, { accountId, answer, counts }) =>
    roomPolls.countVote(accountId, answer === YES ? 'yes' : 'no', readCounts(counts)),
  quickPollFinished: (roomPolls, { counts }) => roomPolls.finishQuickPoll(readCounts(counts)),
};

export const applyRoomPollsPacket = <Kind extends keyof PacketByKind>(
  roomPolls: RoomPolls,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => ROOM_POLLS_PACKET_APPLIERS[kind]?.(roomPolls, packet, performance.now());
