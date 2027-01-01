import { encodeChooseMenuEntry, encodeClickAvatar, encodeClickFurniture } from '@volt/protocol';
import { type Clicks, type HolderReference, writePick } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const EVERY_FURNITURE = 0;

export class ClickCommands {
  readonly #clicks: Clicks;
  readonly #send: PacketSender;

  constructor(clicks: Clicks, send: PacketSender) {
    this.#clicks = clicks;
    this.#send = send;
  }

  clickFurniture(furniture: HolderReference): void {
    this.#send(encodeClickFurniture({ furnitureId: writePick(furniture), category: EVERY_FURNITURE }));
  }

  clickAvatar(roomIndex: number): void {
    this.#send(encodeClickAvatar({ roomIndex }));
  }

  readonly chooseMenuEntry = (holder: HolderReference, entryId: number): void => {
    this.#send(encodeChooseMenuEntry({ isForAvatar: holder.kind === 'avatar', holderId: writePick(holder), entryId }));
    this.closeMenu();
  };

  readonly closeMenu = (): void => this.#clicks.closeMenu();

  readonly pauseRules = (isPaused: boolean): void => this.#clicks.pauseRules(isPaused);

  readonly endPause = (): void => this.#clicks.endPause();
}
