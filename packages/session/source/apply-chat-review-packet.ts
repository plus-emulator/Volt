import { type ChatVote, countVotes, detachReview, type GuardianVote, type HelpDesk, type SoundCues } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { HELP_REQUESTED_SOUND } from './apply-help-packet.ts';
import { CHAT_VOTES } from './chat-review-commands.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readReviewedChat } from './read-reviewed-chat.ts';

interface ChatReviewWorld {
  readonly helpDesk: HelpDesk;
  readonly soundCues: SoundCues;
}

const GUARDIAN_VOTES: readonly GuardianVote[] = ['waiting', ...CHAT_VOTES, 'refused', 'searching'];

const readVotes = (votes: readonly number[]): readonly GuardianVote[] =>
  votes.map((vote) => GUARDIAN_VOTES[vote] ?? 'waiting');

const readVote = (vote: number): ChatVote | undefined => CHAT_VOTES[vote];

export const applyChatReviewPacket = createPanelApplier<ChatReviewWorld>({
  chatReviewOffered: ({ helpDesk, soundCues }, { answerSeconds }, now) => {
    helpDesk.enter({ kind: 'reviewOffered', answerBy: addSeconds(now, answerSeconds) });
    soundCues.give({ kind: 'hotelSound', name: HELP_REQUESTED_SOUND });
  },
  chatReviewStarted: ({ helpDesk }, { record, voteSeconds }, now) =>
    helpDesk.enter({ kind: 'voting', voteBy: addSeconds(now, voteSeconds), chat: readReviewedChat(record) }),
  chatReviewVotesCounted: ({ helpDesk }, { votes }) => helpDesk.change((stage) => countVotes(stage, readVotes(votes))),
  chatReviewDecided: ({ helpDesk }, { ownVote, verdict, votes }) =>
    helpDesk.enter({
      kind: 'decided',
      verdict: readVote(verdict),
      ownVote: readVote(ownVote),
      votes: readVotes(votes),
    }),
  chatReviewDetached: ({ helpDesk }) => helpDesk.change(detachReview),
});
