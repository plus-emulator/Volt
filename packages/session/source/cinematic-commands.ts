import { encodeFinishSpeechCard, encodeSkipCinematic } from '@volt/protocol/panel-packets.ts';
import type { SpeechEnding } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const SPEECH_ENDINGS: Readonly<Record<SpeechEnding, number>> = { continued: 0, timedOut: 1, speakerGone: 2 };

export class CinematicCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly skip = (): void => this.#send(encodeSkipCinematic());

  readonly finishSpeechCard = (roomId: number, speechId: number, ending: SpeechEnding): void =>
    this.#send(encodeFinishSpeechCard({ roomId, speechId, ending: SPEECH_ENDINGS[ending] }));
}
