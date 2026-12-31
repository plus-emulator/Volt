import { encodeBuyTargetedOffer, encodeChangeTargetedOfferState, encodeRequestTargetedOffer } from '@volt/protocol';
import type { TargetedOffers } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { MINIMIZED_OFFER, OPEN_OFFER } from './targeted-offer-states.ts';

const LONGEST_TIMER_MILLISECONDS = 2_147_483_647;

export class TargetedOfferCommands {
  readonly #targetedOffers: TargetedOffers;
  readonly #send: PacketSender;
  #endTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(targetedOffers: TargetedOffers, send: PacketSender) {
    this.#targetedOffers = targetedOffers;
    this.#send = send;
    targetedOffers.subscribe(this.#dropAtEnd);
  }

  readonly request = (): void => this.#send(encodeRequestTargetedOffer());

  readonly minimize = (isMinimized: boolean): void => {
    const { offer } = this.#targetedOffers;
    if (!offer) return;
    this.#targetedOffers.minimize(isMinimized);
    this.#send(
      encodeChangeTargetedOfferState({ offerId: offer.id, trackingState: isMinimized ? MINIMIZED_OFFER : OPEN_OFFER }),
    );
    if (!isMinimized) this.request();
  };

  readonly buy = (offerId: number, amount: number): void => {
    this.#dropAtEnd();
    if (this.#targetedOffers.offer?.id === offerId) this.#send(encodeBuyTargetedOffer({ offerId, amount }));
  };

  readonly #dropAtEnd = (): void => {
    clearTimeout(this.#endTimer);
    const endsAt = this.#targetedOffers.offer?.endsAt;
    if (!endsAt) return;
    const millisecondsLeft = endsAt.getTime() - Date.now();
    if (millisecondsLeft <= 0) this.#targetedOffers.receive(undefined);
    else this.#endTimer = setTimeout(this.#dropAtEnd, Math.min(millisecondsLeft, LONGEST_TIMER_MILLISECONDS));
  };
}
