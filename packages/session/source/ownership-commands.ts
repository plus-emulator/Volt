import { encodeRequestRoomCategories } from '@volt/protocol';
import {
  encodeChangeFilteredWord,
  encodeChooseRoomCategory,
  encodeDeleteRoom,
  encodeGiveRights,
  encodeGiveUpRights,
  encodeLiftBan,
  encodeRemoveAllRights,
  encodeRemoveRights,
  encodeRequestBannedPlayers,
  encodeRequestFilteredWords,
  encodeRequestOccupiedTiles,
  encodeRequestRaidProtection,
  encodeRequestRightsHolders,
  encodeRequestRoomSettings,
  encodeSaveFloorPlan,
  encodeSaveRaidProtection,
  encodeSaveRoomSettings,
  encodeSwitchRoomMute,
} from '@volt/protocol/panel-packets.ts';
import {
  type FloorPlanDraft,
  type Navigator,
  type Ownership,
  type RaidProtection,
  type RaidSettings,
  type Room,
  type RoomSettingsDraft,
  type TradePolicy,
  writeHeightmap,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { RAID_ACTIONS, RAID_SENSITIVITIES } from './raid-protection-numbers.ts';
import {
  ACCESS_BY_NUMBER,
  FLOOD_FILTERS,
  KICK_POLICIES,
  POWER_POLICIES,
  TRADE_POLICIES,
} from './room-policy-numbers.ts';
import { MOST_TAGS } from './room-tags.ts';

interface OwnershipSurroundings {
  readonly navigator: Navigator;
  readonly ownership: Ownership;
  readonly raidProtection: RaidProtection;
  readonly room: Room;
}

const LINE_BREAKS = /[\r\n]+/;
const NO_FIXED_WALL_HEIGHT = -1;

const writeFloorLook = ({ entryTile, floorThickness, wallThickness }: FloorPlanDraft) => ({
  doorX: entryTile.x,
  doorY: entryTile.y,
  doorRotation: entryTile.rotation,
  wallThickness,
  floorThickness,
});

export class OwnershipCommands {
  readonly #ownership: Ownership;
  readonly #navigator: Navigator;
  readonly #raidProtection: RaidProtection;
  readonly #room: Room;
  readonly #send: PacketSender;

  constructor({ navigator, ownership, raidProtection, room }: OwnershipSurroundings, send: PacketSender) {
    this.#ownership = ownership;
    this.#navigator = navigator;
    this.#raidProtection = raidProtection;
    this.#room = room;
    this.#send = send;
  }

  readonly openSettings = (roomId: number): void => {
    if (roomId === this.#room.visit.roomId) this.#ownership.clear(roomId);
    else this.#ownership.forgetSettings(roomId);
    this.requestCategories();
    this.requestSettings(roomId);
  };

  readonly requestCategories = (): void => {
    this.#send(encodeRequestRoomCategories());
  };

  readonly chooseCategory = (roomId: number, categoryId: number, tradePolicy: TradePolicy): void => {
    this.#send(encodeChooseRoomCategory({ roomId, categoryId, tradeMode: TRADE_POLICIES.indexOf(tradePolicy) }));
    this.forgetCategory();
  };

  readonly forgetCategory = (): void => this.#ownership.wantCategory(undefined);

  readonly requestSettings = (roomId: number): void => {
    this.#send(encodeRequestRoomSettings({ roomId }));
  };

  readonly saveSettings = (draft: RoomSettingsDraft): void => {
    this.#send(
      encodeSaveRoomSettings({
        ...draft,
        tags: draft.tags.filter((tag) => tag.trim() !== '').slice(0, MOST_TAGS),
        access: ACCESS_BY_NUMBER.indexOf(draft.access),
        password: draft.access === 'password' ? draft.password : '',
        tradePolicy: TRADE_POLICIES.indexOf(draft.tradePolicy),
        mutePolicy: POWER_POLICIES.indexOf(draft.mutePolicy),
        kickPolicy: KICK_POLICIES.indexOf(draft.kickPolicy),
        banPolicy: POWER_POLICIES.indexOf(draft.banPolicy),
        floodFilter: FLOOD_FILTERS.indexOf(draft.floodFilter),
      }),
    );
  };

  readonly deleteRoom = (roomId: number): void => {
    this.#send(encodeDeleteRoom({ roomId }));
    if (this.#navigator.homeRoomId === roomId) this.#navigator.chooseHomeRoom(0);
  };

  readonly switchMute = (): void => {
    this.#send(encodeSwitchRoomMute());
  };

  readonly giveUpRights = (): void => {
    this.#send(encodeGiveUpRights({ roomId: this.#room.visit.roomId }));
  };

  readonly requestOccupiedTiles = (): void => {
    this.#ownership.listOccupiedTiles([]);
    this.#send(encodeRequestOccupiedTiles());
  };

  readonly saveFloorPlan = (draft: FloorPlanDraft): void => {
    this.#send(
      encodeSaveFloorPlan({
        ...writeFloorLook(draft),
        heightmap: writeHeightmap(draft.plan),
        wallHeight: draft.plan.fixedWallHeight,
      }),
    );
  };

  readonly importFloorPlan = (planText: string, draft: FloorPlanDraft): void => {
    this.#send(
      encodeSaveFloorPlan({
        ...writeFloorLook(draft),
        heightmap: planText.trim().split(LINE_BREAKS).join('\r'),
        wallHeight: NO_FIXED_WALL_HEIGHT,
      }),
    );
  };

  readonly requestRightsHolders = (): void => {
    this.#send(encodeRequestRightsHolders());
  };

  readonly giveRights = (accountId: number): void => {
    this.#send(encodeGiveRights({ accountId }));
  };

  readonly removeRights = (accountId: number): void => {
    this.#send(encodeRemoveRights({ accountIds: [accountId] }));
  };

  readonly removeAllRights = (): void => {
    this.#send(encodeRemoveAllRights());
    this.requestRightsHolders();
  };

  readonly requestBannedPlayers = (): void => {
    this.#ownership.listBannedPlayers([]);
    this.#send(encodeRequestBannedPlayers());
  };

  readonly liftBan = (accountId: number): void => {
    this.#send(encodeLiftBan({ accountId, roomId: this.#room.visit.roomId }));
  };

  readonly requestRaidProtection = (roomId: number): void => {
    this.#raidProtection.describe(undefined);
    this.#send(encodeRequestRaidProtection({ roomId }));
  };

  readonly saveRaidProtection = (roomId: number, settings: RaidSettings, isConfirmed: boolean): void => {
    this.#send(
      encodeSaveRaidProtection({
        ...settings,
        roomId,
        isConfirmed,
        sensitivity: RAID_SENSITIVITIES.indexOf(settings.sensitivity),
        action: RAID_ACTIONS.indexOf(settings.action),
        guardSensitivity: RAID_SENSITIVITIES.indexOf(settings.guardSensitivity),
      }),
    );
  };

  readonly requestFilteredWords = (): void => {
    this.#send(encodeRequestFilteredWords());
  };

  readonly changeFilteredWord = (word: string, isFiltered: boolean): void => {
    this.#send(encodeChangeFilteredWord({ roomId: this.#room.visit.roomId, isFiltered, word }));
    this.requestFilteredWords();
  };
}
