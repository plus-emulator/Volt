import {
  encodeChangeMoodLight,
  encodeOpenGift,
  encodeOpenMoodLight,
  encodeOpenNote,
  encodeRedeemCredits,
  encodeRemoveNote,
  encodeSwitchMoodLight,
  encodeWriteNote,
} from '@volt/protocol';
import type { FurnitureContents, MoodLightPreset, NoteContent } from '@volt/world';
import { SURFACES_COVERAGE } from './apply-contents-packet.ts';
import type { PacketSender } from './packet-sender.ts';

const EVERYTHING_COVERAGE = 1;
const COLOR_DIGITS = 6;

const writeColor = (color: number): string => `#${color.toString(16).padStart(COLOR_DIGITS, '0').toUpperCase()}`;

export class ContentsCommands {
  readonly contents: FurnitureContents;
  readonly #send: PacketSender;

  constructor(contents: FurnitureContents, send: PacketSender) {
    this.contents = contents;
    this.#send = send;
  }

  openNote(furnitureId: number): void {
    this.#send(encodeOpenNote({ furnitureId }));
  }

  openMoodLight(): void {
    this.#send(encodeOpenMoodLight());
  }

  readonly writeNote = (note: NoteContent): void => {
    if (this.contents.shown?.furnitureId === note.furnitureId) this.contents.show(note);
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

  readonly openGift = (furnitureId: number): void => {
    this.#send(encodeOpenGift({ furnitureId }));
  };
}
