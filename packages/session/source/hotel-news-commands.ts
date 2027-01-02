import {
  encodeCheckBadgeRequest,
  encodeRequestBadge,
  encodeRequestBonusRare,
  encodeRequestHotelPromotions,
  encodeRequestLimitedRelease,
} from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

export class HotelNewsCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly requestHotelPromotions = (): void => this.#send(encodeRequestHotelPromotions());

  readonly requestLimitedRelease = (): void => this.#send(encodeRequestLimitedRelease());

  readonly requestBonusRare = (): void => this.#send(encodeRequestBonusRare());

  readonly checkBadgeRequest = (requestCode: string): void => this.#send(encodeCheckBadgeRequest({ requestCode }));

  readonly requestBadge = (requestCode: string): void => this.#send(encodeRequestBadge({ requestCode }));
}
