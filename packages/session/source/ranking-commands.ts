import { encodeFollowRanking } from '@volt/protocol';
import type { Rankings, ShownRanking } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const NO_VARIABLE = '0';

export class RankingCommands {
  readonly #rankings: Rankings;
  readonly #send: PacketSender;

  constructor(rankings: Rankings, send: PacketSender) {
    this.#rankings = rankings;
    this.#send = send;
  }

  requestAll(): void {
    this.#send(encodeFollowRanking({ rankingId: 0, revision: 0, variableId: NO_VARIABLE, parts: [] }));
  }

  readonly chooseVariable = (id: number, variableId: string): void => this.#rankings.chooseVariable(id, variableId);

  readonly follow = (ranking: Pick<ShownRanking, 'id' | 'revision' | 'variableId'>, parts: readonly number[]): void => {
    const { id, revision, variableId } = ranking;
    if (variableId !== NO_VARIABLE) this.#send(encodeFollowRanking({ rankingId: id, revision, variableId, parts }));
  };
}
