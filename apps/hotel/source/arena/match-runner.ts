import { type Arena, type ArenaState, createArena, measureChecksum, readArenaState, runTurn } from '@volt/snowstorm';
import type { ArenaPlan, ArenaRecord, MatchNews, TurnReport } from '@volt/world';

const QUIET_SUBTURN = { events: [] };
const QUIET_TURN = [QUIET_SUBTURN, QUIET_SUBTURN, QUIET_SUBTURN];

interface RunnerOptions {
  readonly plan: ArenaPlan;
  readonly onRun: (states: readonly ArenaState[]) => void;
  readonly onRestore: (state: ArenaState) => void;
  readonly requestState: () => void;
}

interface RunningMatch {
  readonly arena: Arena;
  readonly state: ArenaState;
}

export class MatchRunner {
  readonly #options: RunnerOptions;
  #match: RunningMatch | undefined;

  constructor(options: RunnerOptions) {
    this.#options = options;
  }

  get match(): RunningMatch | undefined {
    return this.#match;
  }

  follow(news: MatchNews): void {
    if (news.kind === 'countdown') this.#restore(0, news.records);
    if (news.kind === 'started') this.#run(QUIET_TURN);
    if (news.kind === 'turn') this.#follow(news.report);
    if (news.kind === 'restored') {
      this.#restore(news.report.turn + 1, news.records);
      this.#run(news.report.subturns);
    }
  }

  #follow(report: TurnReport): void {
    if (!this.#agreesWith(report)) this.#options.requestState();
    this.#run(report.subturns);
  }

  #agreesWith({ checksum, turn }: TurnReport): boolean {
    if (!this.#match) return false;
    const { state } = this.#match;
    return state.turn === turn + 1 && measureChecksum(turn, state.objects) === checksum;
  }

  #restore(turn: number, records: readonly ArenaRecord[]): void {
    const state = readArenaState(turn, records);
    this.#match = { arena: this.#match?.arena ?? createArena(this.#options.plan, state.objects), state };
    this.#options.onRestore(state);
  }

  #run(subturns: TurnReport['subturns']): void {
    if (!this.#match) return;
    const { arena, state } = this.#match;
    const states = runTurn(arena, state, subturns);
    this.#match = { arena, state: states.at(-1) ?? state };
    this.#options.onRun(states);
  }
}
