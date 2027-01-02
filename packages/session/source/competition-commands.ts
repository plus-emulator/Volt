import { encodeRequestCompetition } from '@volt/protocol';
import {
  encodeEnterCompetition,
  encodeRequestCompetitionEntry,
  encodeVisitCompetitionRoomOf,
  encodeVisitRandomCompetitionRoom,
  encodeVisitRoomToEnter,
  encodeVoteForCompetitionRoom,
} from '@volt/protocol/panel-packets.ts';
import type { CompetitionEntry, Room, RoomCompetition } from '@volt/world';
import type { HotelWorld } from './hotel-world.ts';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const ENTRY_STEPS = { check: 0, acceptRules: 1, submit: 2, confirm: 3 } as const;
const RECHECKED_STAGES: ReadonlySet<CompetitionEntry['stage']> = new Set(['open', 'confirming', 'furnitureMissing']);
const RECHECK_PAUSE_MILLISECONDS = 1000;

const countFurniture = ({ floorFurniture, wallFurniture }: Room): number => floorFurniture.size + wallFurniture.size;

export class CompetitionCommands {
  static readonly follow = createApplier<CompetitionCommands>({
    competitionEntryAnswered: (commands) => commands.#noteFurniture(),
    talentLevelReached: (commands) => commands.#askAgain(),
  });
  readonly #competition: RoomCompetition;
  readonly #room: Room;
  readonly #send: PacketSender;
  #furnitureCount = 0;
  #recheck: ReturnType<typeof setTimeout> | undefined;

  constructor({ room, roomCompetition }: Pick<HotelWorld, 'room' | 'roomCompetition'>, send: PacketSender) {
    this.#competition = roomCompetition;
    this.#room = room;
    this.#send = send;
    room.subscribe(({ kind }) => {
      if (kind === 'furniture' || kind === 'pickedUp') this.#followFurniture();
    });
  }

  readonly enter = (competitionCode: string, step: keyof typeof ENTRY_STEPS): void =>
    this.#send(encodeEnterCompetition({ competitionCode, step: ENTRY_STEPS[step] }));

  readonly vote = (competitionCode: string): void => {
    this.#send(encodeVoteForCompetitionRoom({ competitionCode }));
    this.close();
  };

  readonly visitRoomOf = (competitionCode: string, accountId: number): void =>
    this.#send(encodeVisitCompetitionRoomOf({ competitionCode, accountId }));

  readonly visitRandomRoom = (competitionCode: string): void =>
    this.#send(encodeVisitRandomCompetitionRoom({ competitionCode }));

  readonly visitRoomToEnter = (): void => {
    this.#competition.unmute();
    this.#send(encodeVisitRoomToEnter());
  };

  readonly requestEntry = (competitionCode: string): void =>
    this.#send(encodeRequestCompetitionEntry({ competitionCode }));

  readonly close = (): void => this.#competition.invite(undefined);

  readonly mute = (): void => this.#competition.mute();

  #askAgain(): void {
    if (this.#room.visit.phase === 'inside' && !this.#competition.isMuted) this.#send(encodeRequestCompetition());
  }

  #noteFurniture(): void {
    this.#furnitureCount = countFurniture(this.#room);
  }

  #followFurniture(): void {
    if (this.#recheck !== undefined || countFurniture(this.#room) === this.#furnitureCount) return;
    this.#recheck = setTimeout(() => {
      this.#recheck = undefined;
      const { invitation } = this.#competition;
      if (invitation?.kind !== 'entry' || !RECHECKED_STAGES.has(invitation.stage)) return;
      this.enter(invitation.code, 'check');
    }, RECHECK_PAUSE_MILLISECONDS);
  }
}
