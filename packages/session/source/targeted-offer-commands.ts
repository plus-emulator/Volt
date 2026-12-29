import { encodeBuyTargetedOffer, encodeChangeTargetedOfferState, encodeRequestTargetedOffer } from '@volt/protocol';
import type { TargetedOffers } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { MINIMIZED_OFFER, OPEN_OFFER } from './targeted-offer-states.ts';

export class TargetedOfferCommands {
  readonly #targetedOffers: TargetedOffers;
  readonly #send: PacketSender;

  constructor(targetedOffers: TargetedOffers, send: PacketSender) {
    this.#targetedOffers = targetedOffers;
    this.#send = send;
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

  readonly buy = (offerId: number, amount: number): void => this.#send(encodeBuyTargetedOffer({ offerId, amount }));
}
