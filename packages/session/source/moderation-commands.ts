import {
  encodeAnswerDoorbell,
  encodeBanPlayer,
  encodeGiveRights,
  encodeIgnorePlayer,
  encodeKickPlayer,
  encodeMutePlayer,
  encodeRemoveRights,
  encodeStopIgnoring,
} from '@volt/protocol/panel-packets.ts';
import type { Room } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const BAN_DURATIONS = { hour: 'RWUAM_BAN_USER_HOUR', day: 'RWUAM_BAN_USER_DAY', forever: 'RWUAM_BAN_USER_PERM' };

export class ModerationCommands {
  static readonly follow = createApplier<ModerationCommands>({
    doorbellRung: (moderation, { playerName }) => moderation.#refuseUnlisted(playerName),
  });
  readonly #room: Room;
  readonly #send: PacketSender;

  constructor(room: Room, send: PacketSender) {
    this.#room = room;
    this.#send = send;
  }

  readonly answerDoorbell = (playerName: string, isWelcome: boolean): void => {
    this.#room.visitorsAtDoor.forget(playerName);
    this.#send(encodeAnswerDoorbell({ playerName, isWelcome }));
  };

  readonly kick = (accountId: number): void => {
    this.#send(encodeKickPlayer({ accountId }));
  };

  readonly mute = (accountId: number, minutes: number): void => {
    this.#send(encodeMutePlayer({ accountId, roomId: this.#room.visit.roomId, minutes }));
  };

  readonly ban = (accountId: number, duration: keyof typeof BAN_DURATIONS): void => {
    this.#send(encodeBanPlayer({ accountId, roomId: this.#room.visit.roomId, duration: BAN_DURATIONS[duration] }));
  };

  readonly giveRights = (accountId: number): void => {
    this.#send(encodeGiveRights({ accountId }));
  };

  readonly removeRights = (accountId: number): void => {
    this.#send(encodeRemoveRights({ accountIds: [accountId] }));
  };

  readonly ignore = (accountId: number): void => {
    this.#send(encodeIgnorePlayer({ accountId }));
  };

  readonly stopIgnoring = (accountId: number): void => {
    this.#send(encodeStopIgnoring({ accountId }));
  };

  #refuseUnlisted(playerName: string): void {
    if (playerName === '' || this.#room.visitorsAtDoor.names.includes(playerName)) return;
    this.answerDoorbell(playerName, false);
  }
}
