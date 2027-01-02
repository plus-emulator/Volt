import type { RentableSpaceDescribedPacket, RentOfferDescribedPacket } from '@volt/protocol';
import {
  encodeEndSpaceRent,
  encodeExtendOwnedRent,
  encodeExtendPlacedRent,
  encodeRentSpace,
  encodeRequestRentableSpace,
  encodeRequestRentOffer,
} from '@volt/protocol/panel-packets.ts';
import {
  CREDITS,
  type FurnitureContents,
  type Price,
  type RentQuestion,
  type Rentals,
  type SpaceRefusal,
} from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import type { HotelWorld } from './hotel-world.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const REFUSALS_BY_NUMBER: Readonly<Record<number, SpaceRefusal>> = {
  100: 'alreadyRented',
  101: 'notRented',
  102: 'notRentedByPlayer',
  103: 'onlyOneSpace',
  200: 'credits',
  201: 'points',
  202: 'notAllowed',
  203: 'club',
  300: 'disabled',
  400: 'rejected',
};

const readRefusal = (number: number): SpaceRefusal | undefined =>
  number === 0 ? undefined : (REFUSALS_BY_NUMBER[number] ?? 'rejected');

const readPrice = ({ pointsType, price }: RentableSpaceDescribedPacket): Price =>
  pointsType === CREDITS ? { credits: price, points: 0, pointsType: 0 } : { credits: 0, points: price, pointsType };

const isOfferFor = (offer: RentOfferDescribedPacket, question: RentQuestion | undefined): boolean =>
  offer.className === question?.className &&
  offer.isBuyout === question.isBuyout &&
  offer.isWallFurniture === (question.furniture.kind === 'wall');

export class RentalCommands {
  static readonly follow = createPanelApplier<RentalCommands>({
    rentableSpaceDescribed: (rentals, packet) => rentals.#showSpace(packet),
    rentableSpaceRented: (rentals) => rentals.openSpace(rentals.#spaceId),
    rentableSpaceRefused: (rentals, { refusal }) => rentals.#refuse(readRefusal(refusal)),
    rentOfferDescribed: (rentals, offer) => {
      const { credits, points, pointsType } = offer;
      if (isOfferFor(offer, rentals.#rentals.question)) rentals.#rentals.quote({ credits, points, pointsType });
    },
  });
  readonly #rentals: Rentals;
  readonly #contents: FurnitureContents;
  readonly #send: PacketSender;
  #spaceId = 0;

  constructor({ contents, rentals }: Pick<HotelWorld, 'contents' | 'rentals'>, send: PacketSender) {
    this.#contents = contents;
    this.#rentals = rentals;
    this.#send = send;
  }

  openSpace(furnitureId: number): void {
    this.#spaceId = furnitureId;
    this.#send(encodeRequestRentableSpace({ furnitureId }));
  }

  readonly rentSpace = (furnitureId: number): void => {
    this.#send(encodeRentSpace({ furnitureId }));
  };

  readonly endSpaceRent = (furnitureId: number): void => {
    this.#send(encodeEndSpaceRent({ furnitureId }));
  };

  readonly ask = (question: RentQuestion): void => {
    const { className, furniture, isBuyout } = question;
    this.#rentals.ask(question);
    this.#send(encodeRequestRentOffer({ className, isBuyout, isWallFurniture: furniture.kind === 'wall' }));
  };

  readonly dismiss = (): void => this.#rentals.ask(undefined);

  readonly accept = ({ furniture, isBuyout, place }: RentQuestion): void => {
    const furnitureId = furniture.id;
    this.#rentals.ask(undefined);
    this.#send(
      place === 'room'
        ? encodeExtendPlacedRent({ furnitureId, isBuyout, isWallFurniture: furniture.kind === 'wall' })
        : encodeExtendOwnedRent({ furnitureId, isBuyout }),
    );
  };

  #showSpace(packet: RentableSpaceDescribedPacket): void {
    this.#contents.show({
      kind: 'rentableSpace',
      furnitureId: this.#spaceId,
      renterName: packet.isRented ? packet.renterName : undefined,
      endsAt: addSeconds(performance.now(), packet.secondsLeft),
      price: readPrice(packet),
      refusal: readRefusal(packet.refusal),
      failure: undefined,
    });
  }

  #refuse(failure: SpaceRefusal | undefined): void {
    const { shown } = this.#contents;
    if (shown?.kind === 'rentableSpace') this.#contents.show({ ...shown, failure });
  }
}
