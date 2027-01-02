import {
  encodeAddFavourite,
  encodeChangeQueue,
  encodeChangeSectionView,
  encodeChooseHomeRoom,
  encodeCreateRoom,
  encodeEnterSuggestedRoom,
  encodeFoldSection,
  encodeForgetSearch,
  encodeRememberNavigatorWindow,
  encodeRemoveFavourite,
  encodeCheckBadgeRequest,
  encodeRequestBadge,
  encodeRequestBonusRare,
  encodeRequestHotelPromotions,
  encodeRequestNavigatorChoices,
  encodeRequestOwnRoomLimit,
  encodeRequestRoomCategories,
  encodeRequestRoomDetails,
  encodeSaveSearch,
  encodeSearchCompetitionRooms,
  encodeSearchRooms,
  encodeUnfoldSection,
} from '@volt/protocol';
import {
  COMPETITION_ROOMS,
  joinRoomQuery,
  type Navigator,
  type NavigatorWindow,
  type NewRoom,
  type Room,
  type RoomQueue,
  type RoomSearch,
  splitRoomQuery,
} from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';
import { TRADE_POLICIES } from './room-policy-numbers.ts';
import { shortenTag } from './room-tags.ts';
import { LIST_VIEW, PICTURE_VIEW } from './section-views.ts';

const CLOSED_PANE_WIDTH = 425;
const OPEN_PANE_WIDTH = 578;

const QUEUE_TARGETS: Readonly<Record<RoomQueue['line'], number>> = { spectators: 1, visitors: 2 };

interface NavigatorWorld {
  readonly navigator: Navigator;
  readonly room: Room;
}

export class NavigatorCommands {
  static readonly follow = createApplier<NavigatorCommands>({
    roomEntered: (navigator, { roomId }) => navigator.requestRoomDetails(roomId),
    roomChanged: (navigator, { roomId }) => navigator.requestRoomDetails(roomId),
    doorbellRung: (navigator) => navigator.#nameClosedRoom(),
    doorKeptShut: (navigator) => navigator.#nameClosedRoom(),
    hotelError: (navigator) => navigator.#nameClosedRoom(),
  });
  readonly #navigator: Navigator;
  readonly #room: Room;
  readonly #send: PacketSender;

  constructor({ navigator, room }: NavigatorWorld, send: PacketSender) {
    this.#navigator = navigator;
    this.#room = room;
    this.#send = send;
  }

  readonly requestRoomDetails = (roomId: number): void => {
    this.#send(encodeRequestRoomDetails({ roomId, entering: 1, forwarding: 0 }));
  };

  readonly describeRoom = (roomId: number): void => {
    this.#navigator.askAbout(roomId);
    this.#send(encodeRequestRoomDetails({ roomId, entering: 0, forwarding: 0 }));
  };

  readonly searchRooms = ({ category, query }: RoomSearch): void => {
    if (category === COMPETITION_ROOMS) {
      const [competitionId, page] = query.split('/').map(Number);
      this.#send(encodeSearchCompetitionRooms({ competitionId: competitionId ?? 0, page: page ?? 0 }));
      return;
    }
    const { filter, text } = splitRoomQuery(query);
    const sentText = filter === 'tag' ? shortenTag(text) : text;
    this.#send(encodeSearchRooms({ category, query: sentText.trim() && joinRoomQuery({ filter, text: sentText }) }));
  };

  readonly enterSuggestedRoom = (suggestion: string): void => this.#send(encodeEnterSuggestedRoom({ suggestion }));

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

  readonly checkBadgeRequest = (requestCode: string): void => {
    this.#send(encodeCheckBadgeRequest({ requestCode }));
  };

  readonly requestBadge = (requestCode: string): void => {
    this.#send(encodeRequestBadge({ requestCode }));
  };

  readonly requestBonusRare = (): void => {
    this.#send(encodeRequestBonusRare());
  };

  readonly forgetRefusal = (): void => this.#room.forgetRefusal();

  readonly changeQueue = (line: RoomQueue['line']): void => {
    this.#send(encodeChangeQueue({ target: QUEUE_TARGETS[line] }));
  };

  readonly startCreating = (): void => {
    this.#navigator.limitOwnRooms(undefined);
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

  #nameClosedRoom(): void {
    const { details, phase, roomId } = this.#room.visit;
    if (phase === 'inside' || details || roomId === 0) return;
    this.#send(encodeRequestRoomDetails({ roomId, entering: 0, forwarding: 0 }));
  }
}
