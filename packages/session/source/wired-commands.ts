import {
  encodeApplyWiredSnapshot,
  encodeCreateWiredKey,
  encodeRequestWiredVariables,
  encodeRequestWiredVariablesHash,
  encodeSaveWiredAction,
  encodeSaveWiredAddon,
  encodeSaveWiredCondition,
  encodeSaveWiredSelector,
  encodeSaveWiredTrigger,
  encodeSaveWiredVariable,
  encodeShareWiredAddons,
} from '@volt/protocol/panel-packets.ts';
import type { Wired, WiredBox, WiredCategory, WiredSettings } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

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
  static readonly follow = createPanelApplier<WiredCommands>({
    wiredVariablesHashed: (wired, { hash }) => wired.refreshVariables(hash),
  });
  readonly #wired: Wired;
  readonly #send: PacketSender;

  constructor(wired: Wired, send: PacketSender) {
    this.#wired = wired;
    this.#send = send;
  }

  readonly save = ({ category, furnitureId }: WiredBox, settings: WiredSettings): void => {
    this.#wired.answer(undefined);
    this.#send(SAVE_ENCODERS[category]({ ...settings, furnitureId }));
  };

  readonly checkVariables = (): void => this.#send(encodeRequestWiredVariablesHash());

  readonly refreshVariables = (hash: number): void => {
    if (hash !== 0 && hash === this.#wired.variablesHash) return;
    this.#send(encodeRequestWiredVariables({ knownVariables: this.#wired.variableHashes }));
  };

  readonly applySnapshot = (furnitureId: number): void => this.#send(encodeApplyWiredSnapshot({ furnitureId }));

  readonly shareAddons = (furnitureId: number): void => this.#send(encodeShareWiredAddons({ furnitureId }));

  readonly createKey = (furnitureId: number, isReadKey: boolean): void =>
    this.#send(encodeCreateWiredKey({ furnitureId, isReadKey }));
}
