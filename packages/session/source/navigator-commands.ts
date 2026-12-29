import {
  encodeAddFavourite,
  encodeChangeSectionView,
  encodeChooseHomeRoom,
  encodeCreateRoom,
  encodeEnterRandomRoom,
  encodeFoldSection,
  encodeForgetSearch,
  encodeRemoveFavourite,
  encodeRequestBonusRare,
  encodeRequestHotelPromotions,
  encodeRequestNavigatorChoices,
  encodeRequestOwnRoomLimit,
  encodeRequestRoomCategories,
  encodeSaveSearch,
  encodeSearchRooms,
  encodeUnfoldSection,
} from '@volt/protocol';
import { type Navigator, type NewRoom, type RoomSearch, splitRoomQuery } from '@volt/world';
import { PICTURE_VIEW } from './apply-navigator-packet.ts';
import type { PacketSender } from './packet-sender.ts';
import { TRADE_POLICIES } from './room-policy-numbers.ts';

const LIST_VIEW = 0;

export class NavigatorCommands {
  readonly #navigator: Navigator;
  readonly #send: PacketSender;

  constructor(navigator: Navigator, send: PacketSender) {
    this.#navigator = navigator;
    this.#send = send;
  }

  readonly searchRooms = ({ category, query }: RoomSearch): void => {
    this.#send(encodeSearchRooms({ category, query: splitRoomQuery(query).text.trim() && query }));
  };

  readonly enterRandomRoom = (): void => this.#send(encodeEnterRandomRoom());

  readonly requestChoices = (): void => this.#send(encodeRequestNavigatorChoices());

  readonly saveSearch = ({ category, query }: RoomSearch): void => {
    this.#send(encodeSaveSearch({ category, query }));
  };

  readonly forgetSearch = (searchId: number): void => {
    this.#send(encodeForgetSearch({ searchId }));
  };

  readonly foldSection = (code: string, isFolded: boolean): void => {
    this.#navigator.foldSection(code, isFolded);
    this.#send(isFolded ? encodeFoldSection({ code }) : encodeUnfoldSection({ code }));
  };

  readonly showPictures = (code: string, hasPictures: boolean): void => {
    this.#navigator.showPictures(code, hasPictures);
    this.#send(encodeChangeSectionView({ code, viewMode: hasPictures ? PICTURE_VIEW : LIST_VIEW }));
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
