import {
  encodeApplyWiredSnapshot,
  encodeCreateWiredKey,
  encodeRequestWiredVariables,
  encodeSaveWiredAction,
  encodeSaveWiredAddon,
  encodeSaveWiredCondition,
  encodeSaveWiredSelector,
  encodeSaveWiredTrigger,
  encodeSaveWiredVariable,
  encodeShareWiredAddons,
} from '@volt/protocol';
import type { Wired, WiredBox, WiredCategory, WiredSettings } from '@volt/world';
import type { HotelWorld } from './hotel-world.ts';
import type { PacketSender } from './packet-sender.ts';
import { WiredToolCommands } from './wired-tool-commands.ts';

type SavedWired = WiredSettings & Pick<WiredBox, 'furnitureId'>;

const SAVE_ENCODERS: Readonly<Record<WiredCategory, (saved: SavedWired) => Uint8Array<ArrayBuffer>>> = {
  trigger: encodeSaveWiredTrigger,
  action: encodeSaveWiredAction,
  condition: encodeSaveWiredCondition,
  selector: encodeSaveWiredSelector,
  addon: encodeSaveWiredAddon,
  variable: encodeSaveWiredVariable,
};

export class WiredCommands {
  readonly wired: Wired;
  readonly tools: WiredToolCommands;
  readonly #send: PacketSender;

  constructor(world: Pick<HotelWorld, 'wired' | 'wiredChests' | 'wiredMenu'>, send: PacketSender) {
    this.wired = world.wired;
    this.tools = new WiredToolCommands(world, send);
    this.#send = send;
  }

  readonly save = ({ category, furnitureId }: WiredBox, settings: WiredSettings): void => {
    this.wired.answer(undefined);
    this.#send(SAVE_ENCODERS[category]({ ...settings, furnitureId }));
  };

  readonly refreshVariables = (hash: number): void => {
    if (hash !== 0 && hash === this.wired.variablesHash) return;
    this.#send(encodeRequestWiredVariables({ knownVariables: this.wired.variableHashes }));
  };

  readonly applySnapshot = (furnitureId: number): void => this.#send(encodeApplyWiredSnapshot({ furnitureId }));

  readonly shareAddons = (furnitureId: number): void => this.#send(encodeShareWiredAddons({ furnitureId }));

  readonly createKey = (furnitureId: number, isReadKey: boolean): void =>
    this.#send(encodeCreateWiredKey({ furnitureId, isReadKey }));
}
