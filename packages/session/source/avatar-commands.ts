import {
  encodeChangePosture,
  encodeDance,
  encodeDropCarriedItem,
  encodeExpress,
  encodeSay,
  encodeShout,
  encodeShowSign,
  encodeStartTyping,
  encodeStopTyping,
  encodeWalk,
  encodeWhisper,
} from '@volt/protocol';
import type { Expression, Speech, Tile } from '@volt/world';
import { EXPRESSION_NAMES } from './expression-names.ts';
import type { PacketSender } from './packet-sender.ts';

const NO_TRACKING_ID = -1;
const DEFAULT_CHAT_STYLE = 0;

export class AvatarCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  walkTo({ x, y }: Tile): void {
    this.#send(encodeWalk({ x, y }));
  }

  speak(text: string, volume: Speech['volume']): void {
    const style = DEFAULT_CHAT_STYLE;
    if (volume === 'talk') this.#send(encodeSay({ text, style, trackingId: NO_TRACKING_ID }));
    else this.#send(volume === 'shout' ? encodeShout({ text, style }) : encodeWhisper({ text, style }));
  }

  showTyping(isTyping: boolean): void {
    this.#send(isTyping ? encodeStartTyping() : encodeStopTyping());
  }

  express({ name, signNumber }: Expression): void {
    if (signNumber === undefined) this.#send(encodeExpress({ expression: EXPRESSION_NAMES.indexOf(name) }));
    else this.#send(encodeShowSign({ signNumber }));
  }

  dance(danceNumber: number): void {
    this.#send(encodeDance({ dance: danceNumber }));
  }

  changePosture(isSitting: boolean): void {
    this.#send(encodeChangePosture({ posture: isSitting ? 1 : 0 }));
  }

  dropCarriedItem(): void {
    this.#send(encodeDropCarriedItem());
  }
}
