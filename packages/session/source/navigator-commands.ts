import {
  encodeAddFavourite,
  encodeChooseHomeRoom,
  encodeCreateRoom,
  encodeRemoveFavourite,
  encodeRequestBonusRare,
  encodeRequestHotelPromotions,
  encodeRequestOwnRoomLimit,
  encodeRequestRoomCategories,
  encodeSearchRooms,
} from '@volt/protocol';
import type { NewRoom, RoomSearch } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { TRADE_POLICIES } from './room-policy-numbers.ts';

export class NavigatorCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly searchRooms = ({ category, query }: RoomSearch): void => {
    this.#send(encodeSearchRooms({ category, query }));
  };

  readonly requestHotelNews = (): void => {
    this.#send(encodeRequestHotelPromotions());
    this.#send(encodeRequestBonusRare());
  };

  readonly prepareRoom = (): void => {
    this.#send(encodeRequestRoomCategories());
    this.#send(encodeRequestOwnRoomLimit());
  };

  readonly createRoom = (room: NewRoom): void => {
    this.#send(encodeCreateRoom({ ...room, tradePolicy: TRADE_POLICIES.indexOf(room.tradePolicy) }));
  };

  readonly changeFavourite = (roomId: number, isFavourite: boolean): void => {
    this.#send(isFavourite ? encodeAddFavourite({ roomId }) : encodeRemoveFavourite({ roomId }));
  };

  readonly chooseHomeRoom = (roomId: number): void => {
    this.#send(encodeChooseHomeRoom({ roomId }));
  };
}
