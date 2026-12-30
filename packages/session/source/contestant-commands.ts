import {
  encodeChooseGoal,
  encodeMakeSnowball,
  encodeReportArenaLoaded,
  encodeRequestArenaState,
  encodeSayInArena,
  encodeThrowAtContestant,
  encodeThrowAtTile,
} from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

interface Point {
  readonly x: number;
  readonly y: number;
}

const FULLY_LOADED = 100;
const CHECKSUM_DIFFERS = 1;
const FIRST_SUBTURN = 0;

export class ContestantCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly reportLoaded = (): void => this.#send(encodeReportArenaLoaded({ percentage: FULLY_LOADED }));

  readonly requestState = (): void => this.#send(encodeRequestArenaState({ reason: CHECKSUM_DIFFERS }));

  readonly say = (text: string): void => this.#send(encodeSayInArena({ text }));

  readonly walkTo = ({ x, y }: Point, turn: number): void =>
    this.#send(encodeChooseGoal({ x, y, turn, subturn: FIRST_SUBTURN }));

  readonly throwAtTile = ({ x, y }: Point, style: number, turn: number): void =>
    this.#send(encodeThrowAtTile({ x, y, style, turn, subturn: FIRST_SUBTURN }));

  readonly throwAtContestant = (contestantId: number, style: number, turn: number): void =>
    this.#send(encodeThrowAtContestant({ contestantId, style, turn, subturn: FIRST_SUBTURN }));

  readonly makeSnowball = (turn: number): void => this.#send(encodeMakeSnowball({ turn, subturn: FIRST_SUBTURN }));
}
