import { encodeUseFurniture, type GiftOpenedPacket } from '@volt/protocol';
import {
  encodeAnswerFriendLock,
  encodeChangeMoodLight,
  encodeChooseVideo,
  encodeHangPoleNote,
  encodeOpenGift,
  encodeOpenMoodLight,
  encodeOpenMysteryTrophy,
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
  PoleNoteContent,
  OpenedGiftContent,
  SkipDirection,
  VideoScreen,
} from '@volt/world';
import type { HotelWorld } from './hotel-world.ts';
import { EVERYTHING_COVERAGE, SURFACES_COVERAGE } from './mood-light-coverages.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';
import { readProductKind } from './read-product-kind.ts';

const COLOR_DIGITS = 6;
const EVERY_OWNER = -1;
const SKIP_DIRECTIONS = { previous: 0, next: 1 } as const;

const writeColor = (color: number): string => `#${color.toString(16).padStart(COLOR_DIGITS, '0').toUpperCase()}`;

type GiftWrapping = Pick<OpenedGiftContent, 'recyclerBoxTypeId' | 'senderFigure' | 'senderName'>;

export class ContentsCommands {
  static readonly follow = createPanelApplier<ContentsCommands>({
    giftOpened: (contents, packet) => contents.#showOpenedGift(packet),
    mysteryBoxWaits: (contents) => contents.#contents.show({ kind: 'mysteryBox', furnitureId: contents.#mysteryBoxId }),
  });
  readonly #contents: FurnitureContents;
  readonly #videoScreen: VideoScreen;
  readonly #send: PacketSender;
  #wrapping: GiftWrapping = { recyclerBoxTypeId: undefined, senderFigure: '', senderName: '' };
  #mysteryBoxId = 0;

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

  readonly hangNote = ({ furnitureId, location }: PoleNoteContent, color: string, text: string): void => {
    this.#contents.close();
    this.#send(encodeHangPoleNote({ furnitureId, location, color, text }));
  };

  readonly openMysteryTrophy = (furnitureId: number, text: string): void => {
    this.#send(encodeOpenMysteryTrophy({ furnitureId, text }));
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

  openGift(
    furnitureId: number,
    { recyclerBoxTypeId, senderFigure = '', senderName = '' }: Partial<GiftWrapping>,
  ): void {
    this.#wrapping = { recyclerBoxTypeId, senderFigure, senderName };
    this.#send(encodeOpenGift({ furnitureId }));
  }

  openMysteryBox(furnitureId: number): void {
    this.#mysteryBoxId = furnitureId;
    this.#send(encodeUseFurniture({ furnitureId, parameter: 0 }));
  }

  close(): void {
    this.#contents.close();
  }

  readonly closeGroup = (): void => this.#contents.closeGroup();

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

  #showOpenedGift({ furnitureId, isInRoom, productKind, typeId }: GiftOpenedPacket): void {
    const product = { kind: readProductKind(productKind), typeId };
    this.#contents.show({ kind: 'openedGift', ...this.#wrapping, furnitureId, isInRoom, product });
  }
}
