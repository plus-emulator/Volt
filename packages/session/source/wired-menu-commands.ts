import {
  encodeChangePlayerHolding,
  encodeChangeWiredSettings,
  encodeChangeWiredValue,
  encodeClearVariable,
  encodeClearWiredFaults,
  encodeInspectWiredObject,
  encodeReloadRoom,
  encodeRequestHolders,
  encodeRequestHoldings,
  encodeRequestPlayerHoldings,
  encodeRequestRoomLog,
  encodeRequestWiredFaults,
  encodeRequestWiredLoad,
  encodeRequestWiredSettings,
} from '@volt/protocol/panel-packets.ts';
import type { ValueChange, WiredRoomSettings, WiredMenu, WiredSubject } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const PLAYER = 1;
const ROOM_LOG_PAGE_SIZE = 50;
const HOLDINGS_PAGE_SIZE = 50;
const CHANGE_NUMBERS: Readonly<Record<ValueChange, number>> = { set: 0, create: 1, delete: 2 };

interface RoomLogSearch {
  readonly pageNumber: number;
  readonly level: number;
  readonly origin: number;
  readonly query: string;
}

interface HoldingsSearch {
  readonly variableId: string;
  readonly pageNumber: number;
  readonly order: number;
}

interface VariableWrite {
  readonly variableId: string;
  readonly value: number;
  readonly change: ValueChange;
}

export class WiredMenuCommands {
  readonly #menu: WiredMenu;
  readonly #send: PacketSender;

  constructor(menu: WiredMenu, send: PacketSender) {
    this.#menu = menu;
    this.#send = send;
  }

  readonly measureLoad = (): void => {
    this.#send(encodeRequestWiredLoad());
    this.#send(encodeRequestWiredFaults());
  };

  readonly clearFaults = (): void => this.#send(encodeClearWiredFaults());

  readonly searchRoomLog = ({ query, ...search }: RoomLogSearch): void =>
    this.#send(encodeRequestRoomLog({ ...search, words: query, pageSize: ROOM_LOG_PAGE_SIZE }));

  readonly requestRoomSettings = (): void => this.#send(encodeRequestWiredSettings());

  readonly changeRoomSettings = (settings: WiredRoomSettings): void => this.#send(encodeChangeWiredSettings(settings));

  readonly reloadRoom = (isRollingBack: boolean): void => this.#send(encodeReloadRoom({ isRollingBack }));

  readonly requestHolders = (variableId: string): void => this.#send(encodeRequestHolders({ variableId }));

  readonly clearVariable = (variableId: string): void => {
    this.#menu.show({ refusal: undefined });
    this.#send(encodeClearVariable({ variableId }));
  };

  readonly searchHoldings = (search: HoldingsSearch): void => {
    this.#menu.show({ refusal: undefined });
    this.#send(encodeRequestHoldings({ ...search, pageSize: HOLDINGS_PAGE_SIZE, holderType: PLAYER }));
  };

  readonly openPlayerHoldings = (accountId: number): void => {
    this.#menu.show({ refusal: undefined });
    this.#send(encodeRequestPlayerHoldings({ holderType: PLAYER, accountId }));
  };

  readonly changeHolding = (accountId: number, { change, ...write }: VariableWrite): void => {
    this.#menu.show({ refusal: undefined });
    this.#send(encodeChangePlayerHolding({ ...write, holderType: PLAYER, accountId, change: CHANGE_NUMBERS[change] }));
  };

  readonly inspect = (subject: WiredSubject): void => this.#send(encodeInspectWiredObject(subject));

  readonly changeValue = (subject: WiredSubject, { change, ...write }: VariableWrite): void => {
    this.#send(encodeChangeWiredValue({ ...subject, ...write, change: CHANGE_NUMBERS[change] }));
    this.inspect(subject);
  };
}
