import {
  encodeChangeName,
  encodeCheckName,
  encodeChangeMotto,
  encodeChangePosture,
  encodeDance,
  encodeDropCarriedItem,
  encodeExpress,
  encodeGiveCarriedItem,
  encodeRespectPlayer,
  encodeSay,
  encodeShout,
  encodeShowSign,
  encodeStartTyping,
  encodeStopTyping,
  encodeTurnTo,
  encodeWalk,
  encodeWhisper,
} from '@volt/protocol';
import type { Expression, Player, Speech, Tile } from '@volt/world';
import { FALL_ASLEEP, findExpressionNumber, JUMP } from './expression-numbers.ts';
import type { PacketSender } from './packet-sender.ts';

const NO_TRACKING_ID = -1;
const DEFAULT_CHAT_STYLE = 0;

export class AvatarCommands {
  readonly #player: Player;
  readonly #send: PacketSender;

  constructor(player: Player, send: PacketSender) {
    this.#player = player;
    this.#send = send;
  }

  readonly walkTo = ({ x, y }: Tile): void => {
    this.#send(encodeWalk({ x, y }));
  };

  readonly turnTo = ({ x, y }: Tile): void => {
    this.#send(encodeTurnTo({ x, y }));
  };

  readonly speak = (text: string, volume: Speech['volume']): void => {
    const style = DEFAULT_CHAT_STYLE;
    if (volume === 'talk') this.#send(encodeSay({ text, style, trackingId: NO_TRACKING_ID }));
    else this.#send(volume === 'shout' ? encodeShout({ text, style }) : encodeWhisper({ text, style }));
  };

  readonly showTyping = (isTyping: boolean): void => {
    this.#send(isTyping ? encodeStartTyping() : encodeStopTyping());
  };

  readonly express = ({ name, signNumber }: Expression): void => {
    if (signNumber === undefined) this.#send(encodeExpress({ expression: findExpressionNumber(name) }));
    else this.#send(encodeShowSign({ signNumber }));
  };

  readonly fallAsleep = (): void => {
    this.#send(encodeExpress({ expression: FALL_ASLEEP }));
  };

  readonly jump = (): void => {
    this.#send(encodeExpress({ expression: JUMP }));
  };

  readonly dance = (danceNumber: number): void => {
    this.#send(encodeDance({ dance: danceNumber }));
  };

  readonly changePosture = (isSitting: boolean): void => {
    this.#send(encodeChangePosture({ posture: isSitting ? 1 : 0 }));
  };

  readonly dropCarriedItem = (): void => {
    this.#send(encodeDropCarriedItem());
  };

  readonly giveCarriedItem = (accountId: number): void => {
    this.#send(encodeGiveCarriedItem({ accountId }));
  };

  readonly changeMotto = (motto: string): void => {
    this.#send(encodeChangeMotto({ motto }));
  };

  readonly checkName = (name: string): void => {
    this.#send(encodeCheckName({ name }));
  };

  readonly changeName = (name: string): void => {
    this.#send(encodeChangeName({ name }));
  };

  readonly respect = (accountId: number): void => {
    this.#player.spendRespect();
    this.#send(encodeRespectPlayer({ accountId }));
  };
}
