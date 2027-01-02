import {
  encodeAnswerMissedGifts,
  encodeChangeBotSetting,
  encodeFinishTips,
  encodeRequestGuidance,
  encodeTakeNewcomerGifts,
} from '@volt/protocol/panel-packets.ts';
import { BOT_SKILLS, type NewcomerGifts } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const MISSED_GIFT_ANSWERS = { wanted: 0, never: 2 } as const;
const TOUR_REQUEST = 0;

export class NewcomerCommands {
  readonly #gifts: NewcomerGifts;
  readonly #send: PacketSender;

  constructor(gifts: NewcomerGifts, send: PacketSender) {
    this.#gifts = gifts;
    this.#send = send;
  }

  readonly takeGifts = (choices: readonly number[]): void => {
    const takenGifts = this.#gifts.steps.flatMap(({ day, step }, index) => [day, step, choices[index] ?? 0]);
    this.#gifts.offer([]);
    if (takenGifts.length > 0) this.#send(encodeTakeNewcomerGifts({ choices: takenGifts }));
  };

  readonly putOffGifts = (): void => this.#gifts.offer([]);

  readonly answerMissedGifts = (answer: keyof typeof MISSED_GIFT_ANSWERS): void => {
    this.#gifts.offerMissed(false);
    this.#send(encodeAnswerMissedGifts({ answer: MISSED_GIFT_ANSWERS[answer] }));
  };

  readonly putOffMissedGifts = (): void => this.#gifts.offerMissed(false);

  readonly finishTips = (): void => this.#send(encodeFinishTips());

  readonly proceed = (botId: number, value: string): void =>
    this.#send(encodeChangeBotSetting({ botId, setting: BOT_SKILLS.proceed, value }));

  readonly leaveOnTour = (botId: number): void =>
    this.#send(encodeChangeBotSetting({ botId, setting: BOT_SKILLS.tour, value: '' }));

  readonly requestTour = (text: string): void => this.#send(encodeRequestGuidance({ requestType: TOUR_REQUEST, text }));
}
