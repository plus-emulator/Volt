import { encodeAnswerChatReviewOffer, encodeLeaveChatReview, encodeVoteOnChat } from '@volt/protocol/panel-packets.ts';
import type { ChatVote, HelpDesk } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export const CHAT_VOTES: readonly ChatVote[] = ['acceptable', 'bad', 'veryBad'];

export class ChatReviewCommands {
  readonly #helpDesk: HelpDesk;
  readonly #send: PacketSender;

  constructor(helpDesk: HelpDesk, send: PacketSender) {
    this.#helpDesk = helpDesk;
    this.#send = send;
  }

  readonly answerOffer = (isAccepted: boolean): void => {
    if (isAccepted) this.#helpDesk.enter({ kind: 'gathering' });
    else this.#helpDesk.leave();
    this.#send(encodeAnswerChatReviewOffer({ isAccepted }));
  };

  readonly vote = (vote: ChatVote): void => {
    this.#helpDesk.enter({ kind: 'counting', ownVote: vote, votes: [] });
    this.#send(encodeVoteOnChat({ vote: CHAT_VOTES.indexOf(vote) }));
  };

  readonly leave = (): void => {
    this.#helpDesk.leave();
    this.#send(encodeLeaveChatReview());
  };
}
