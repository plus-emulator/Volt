import {
  encodeAnswerFriendLock,
  encodeChangeMoodLight,
  encodeChooseVideo,
  encodeOpenGift,
  encodeOpenMoodLight,
  encodeOpenNote,
  encodeRedeemCredits,
  encodeReleaseMysteryBox,
  encodeRemoveNote,
  encodeRequestGroupFurniture,
  encodeRequestVideos,
  encodeSkipVideo,
  encodeSwitchMoodLight,
  encodeUnpackGarment,
  encodeUnpackPet,
  encodeWriteNote,
} from '@volt/protocol/panel-packets.ts';
import type {
  FriendLockContent,
  FurnitureContents,
  MoodLightPreset,
  NoteContent,
  SkipDirection,
  VideoScreen,
} from '@volt/world';
import type { HotelWorld } from './hotel-world.ts';
import { EVERYTHING_COVERAGE, SURFACES_COVERAGE } from './mood-light-coverages.ts';
import type { PacketSender } from './packet-sender.ts';

const COLOR_DIGITS = 6;
const EVERY_OWNER = -1;
const SKIP_DIRECTIONS = { previous: 0, next: 1 } as const;

const writeColor = (color: number): string => `#${color.toString(16).padStart(COLOR_DIGITS, '0').toUpperCase()}`;

export class ContentsCommands {
  readonly #contents: FurnitureContents;
  readonly #videoScreen: VideoScreen;
  readonly #send: PacketSender;

  constructor({ contents, videoScreen }: Pick<HotelWorld, 'contents' | 'videoScreen'>, send: PacketSender) {
    this.#contents = contents;
    this.#videoScreen = videoScreen;
    this.#send = send;
  }

  openNote(furnitureId: number): void {
    this.#send(encodeOpenNote({ furnitureId }));
  }

  openMoodLight(): void {
    this.#send(encodeOpenMoodLight());
  }

  readonly writeNote = (note: NoteContent): void => {
    if (this.#contents.shown?.furnitureId === note.furnitureId) this.#contents.show(note);
    this.#send(encodeWriteNote(note));
  };

  readonly removeNote = (furnitureId: number): void => {
    this.#send(encodeRemoveNote({ furnitureId }));
  };

  readonly switchMoodLight = (): void => {
    this.#send(encodeSwitchMoodLight());
  };

  readonly changeMoodLight = ({ color, intensity, isForSurfacesOnly, number }: MoodLightPreset): void => {
    this.#send(
      encodeChangeMoodLight({
        presetNumber: number,
        coverage: isForSurfacesOnly ? SURFACES_COVERAGE : EVERYTHING_COVERAGE,
        color: writeColor(color),
        intensity,
      }),
    );
    this.openMoodLight();
  };

  readonly redeemCredits = (furnitureId: number): void => {
    this.#send(encodeRedeemCredits({ furnitureId }));
  };

  readonly openGift = (furnitureId: number, senderName: string): void => {
    const { shown } = this.#contents;
    this.#contents.lastGiftId = furnitureId;
    this.#contents.lastSenderName = senderName;
    this.#contents.lastSenderFigure = shown?.kind === 'gift' ? shown.senderFigure : '';
    this.#contents.lastRecyclerBoxTypeId = undefined;
    this.#send(encodeOpenGift({ furnitureId }));
  };

  readonly openRecyclerBox = (furnitureId: number, typeId: number): void => {
    this.openGift(furnitureId, '');
    this.#contents.lastRecyclerBoxTypeId = typeId;
  };

  readonly unpackGarment = (furnitureId: number): void => {
    this.#send(encodeUnpackGarment({ furnitureId }));
  };

  readonly unpackPet = (furnitureId: number, name: string): void => {
    this.#send(encodeUnpackPet({ furnitureId, name }));
  };

  readonly answerFriendLock = ({ furnitureId }: FriendLockContent, isConfirmed: boolean): void => {
    this.#send(encodeAnswerFriendLock({ furnitureId, isConfirmed }));
    this.#contents.close();
  };

  openGroupFurniture(furnitureId: number, groupId: number): void {
    this.#send(encodeRequestGroupFurniture({ furnitureId, groupId }));
  }

  readonly releaseMysteryBox = (): void => {
    this.#send(encodeReleaseMysteryBox({ ownerId: EVERY_OWNER }));
    this.#contents.close();
  };

  requestVideos(furnitureId: number): void {
    this.#videoScreen.askAbout(furnitureId);
    this.#send(encodeRequestVideos({ furnitureId }));
  }

  readonly chooseVideo = (furnitureId: number, videoId: string): void => {
    this.#send(encodeChooseVideo({ furnitureId, videoId }));
  };

  readonly skipVideo = (furnitureId: number, direction: SkipDirection): void => {
    this.#send(encodeSkipVideo({ furnitureId, direction: SKIP_DIRECTIONS[direction] }));
  };
}
