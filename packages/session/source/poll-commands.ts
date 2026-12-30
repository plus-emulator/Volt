import { encodeAnswerPoll, encodeDeclinePoll, encodeStartPoll } from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

const QUICK_POLL_ID = 0;

export class PollCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly start = (pollId: number): void => {
    this.#send(encodeStartPoll({ pollId }));
  };

  readonly decline = (pollId: number): void => {
    this.#send(encodeDeclinePoll({ pollId }));
  };

  readonly answer = (pollId: number, questionId: number, answers: readonly string[]): void => {
    this.#send(encodeAnswerPoll({ pollId, questionId, answers }));
  };

  readonly vote = (questionId: number, isYes: boolean): void => {
    this.answer(QUICK_POLL_ID, questionId, [isYes ? '1' : '0']);
  };
}
