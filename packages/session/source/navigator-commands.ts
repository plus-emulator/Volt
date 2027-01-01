import {
  encodeAddFavourite,
  encodeChangeSectionView,
  encodeChooseHomeRoom,
  encodeCreateRoom,
  encodeEnterRandomRoom,
  encodeFoldSection,
  encodeForgetSearch,
  encodeRememberNavigatorWindow,
  encodeRemoveFavourite,
  encodeRequestBonusRare,
  encodeRequestHotelPromotions,
  encodeRequestNavigatorChoices,
  encodeRequestOwnRoomLimit,
  encodeRequestRoomCategories,
  encodeRequestRoomDetails,
  encodeSaveSearch,
  encodeSearchRooms,
  encodeUnfoldSection,
  type IncomingPacket,
} from '@volt/protocol';
import {
  joinRoomQuery,
  type Navigator,
  type NavigatorWindow,
  type NewRoom,
  type Room,
  type RoomSearch,
  splitRoomQuery,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { TRADE_POLICIES } from './room-policy-numbers.ts';
import { shortenTag } from './room-tags.ts';
import { LIST_VIEW, PICTURE_VIEW } from './section-views.ts';

const CLOSED_PANE_WIDTH = 425;
const OPEN_PANE_WIDTH = 578;
const CLOSED_ROOM_ANSWERS: ReadonlySet<IncomingPacket['kind']> = new Set([
  'doorbellRung',
  'doorKeptShut',
  'hotelError',
]);

interface NavigatorWorld {
  readonly navigator: Navigator;
  readonly room: Room;
}

export class NavigatorCommands {
  readonly #navigator: Navigator;
  readonly #room: Room;
  readonly #send: PacketSender;

  constructor({ navigator, room }: NavigatorWorld, send: PacketSender) {
    this.#navigator = navigator;
    this.#room = room;
    this.#send = send;
  }

  readonly follow = (packet: IncomingPacket): void => {
    if (packet.kind === 'roomEntered' || packet.kind === 'roomChanged') this.requestRoomDetails(packet.roomId);
    if (CLOSED_ROOM_ANSWERS.has(packet.kind)) this.#nameClosedRoom();
  };

  readonly requestRoomDetails = (roomId: number): void => {
    this.#send(encodeRequestRoomDetails({ roomId, entering: 1, forwarding: 0 }));
  };

  readonly describeRoom = (roomId: number): void => {
    this.#navigator.askAbout(roomId);
    this.#send(encodeRequestRoomDetails({ roomId, entering: 0, forwarding: 0 }));
  };

  readonly searchRooms = ({ category, query }: RoomSearch): void => {
    const { filter, text } = splitRoomQuery(query);
    const sentText = filter === 'tag' ? shortenTag(text) : text;
    this.#send(encodeSearchRooms({ category, query: sentText.trim() && joinRoomQuery({ filter, text: sentText }) }));
  };

  readonly enterRandomRoom = (): void => this.#send(encodeEnterRandomRoom());

  readonly requestChoices = (): void => this.#send(encodeRequestNavigatorChoices());

  readonly rememberWindow = (window: NavigatorWindow): void => {
    this.#navigator.rememberWindow(window);
    const width = window.isPaneOpen ? OPEN_PANE_WIDTH : CLOSED_PANE_WIDTH;
    this.#send(encodeRememberNavigatorWindow({ ...window, width }));
  };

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

  readonly requestHotelPromotions = (): void => {
    this.#send(encodeRequestHotelPromotions());
  };

  readonly requestBonusRare = (): void => {
    this.#send(encodeRequestBonusRare());
  };

  readonly startCreating = (): void => {
    this.#navigator.askToCreate();
    this.#send(encodeRequestRoomCategories());
    this.#send(encodeRequestOwnRoomLimit());
  };

  readonly createRoom = (room: NewRoom): void => {
    this.#send(encodeCreateRoom({ ...room, tradePolicy: TRADE_POLICIES.indexOf(room.tradePolicy) }));
  };

  readonly changeFavourite = (roomId: number, isFavourite: boolean): void => {
    if (isFavourite && this.#navigator.hasMostFavourites) this.#navigator.refuse('favouritesFull');
    else this.#send(isFavourite ? encodeAddFavourite({ roomId }) : encodeRemoveFavourite({ roomId }));
  };

  readonly chooseHomeRoom = (roomId: number): void => {
    this.#send(encodeChooseHomeRoom({ roomId }));
  };

  #nameClosedRoom(): void {
    const { details, phase, roomId } = this.#room.visit;
    if (phase === 'inside' || details || roomId === 0) return;
    this.#send(encodeRequestRoomDetails({ roomId, entering: 0, forwarding: 0 }));
  }
}
