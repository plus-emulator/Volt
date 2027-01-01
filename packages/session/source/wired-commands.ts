import {
  encodeApplyWiredSnapshot,
  encodeCreateWiredKey,
  encodePickUpQuestionedFurniture,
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
import type { VariableRemoval, Wired, WiredBox, WiredCategory, WiredSettings } from '@volt/world';
import { PICKUP_CATEGORIES } from './furniture-commands.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';
import { readWiredBox } from './read-wired-box.ts';

type SavedWired = WiredSettings & Pick<WiredBox, 'furnitureId'>;
type BoxCatcher = (box: WiredBox) => void;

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
    wiredTriggerOpened: (wired, packet) => wired.#open(readWiredBox(packet, 'trigger')),
    wiredActionOpened: (wired, packet) => {
      const box = readWiredBox(packet, 'action');
      wired.#open({ ...box, settings: { ...box.settings, delay: packet.delay } });
    },
    wiredConditionOpened: (wired, packet) => {
      const box = readWiredBox(packet, 'condition');
      const { isNegative, quantified, quantifier } = packet;
      wired.#open({ ...box, settings: { ...box.settings, quantifier }, isNegative, quantified });
    },
    wiredSelectorOpened: (wired, packet) => {
      const box = readWiredBox(packet, 'selector');
      const { isFilter, isInverted } = packet;
      wired.#open({ ...box, settings: { ...box.settings, isFilter, isInverted } });
    },
    wiredAddonOpened: (wired, packet) => wired.#open(readWiredBox(packet, 'addon')),
    wiredVariableOpened: (wired, packet) => wired.#open(readWiredBox(packet, 'variable')),
    wiredVariablesHashed: (wired, { hash }) => wired.refreshVariables(hash),
  });
  readonly #wired: Wired;
  readonly #removal: VariableRemoval;
  readonly #send: PacketSender;
  #catchBox: BoxCatcher | undefined;

  constructor(wired: Wired, removal: VariableRemoval, send: PacketSender) {
    this.#wired = wired;
    this.#removal = removal;
    this.#send = send;
  }

  readonly save = ({ category, furnitureId }: WiredBox, settings: WiredSettings): void => {
    this.forgetReply();
    this.#send(SAVE_ENCODERS[category]({ ...settings, furnitureId }));
  };

  readonly close = (): void => this.#wired.close();

  readonly forgetReply = (): void => this.#wired.answer(undefined);

  readonly catchBoxes = (catchBox: BoxCatcher | undefined): void => {
    this.#catchBox = catchBox;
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

  readonly answerPickUp = (isAccepted: boolean): void => {
    const { furniture } = this.#removal;
    this.#removal.forget();
    if (!isAccepted || !furniture) return;
    const category = PICKUP_CATEGORIES[furniture.kind];
    this.#send(encodePickUpQuestionedFurniture({ category, furnitureId: furniture.id, isConfirmed: true }));
  };

  #open(box: WiredBox): void {
    if (this.#catchBox) this.#catchBox(box);
    else this.#wired.open(box);
  }
}
