import {
  encodeAcceptWiredTrade,
  encodeCancelWiredTrade,
  encodeChangeWiredOffer,
  encodeOpenContract,
  encodeSaveContract,
} from '@volt/protocol/panel-packets.ts';
import type { WiredChests, WiredContract } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

export class WiredTradeCommands {
  static readonly follow = createPanelApplier<WiredTradeCommands>({
    contractOffered: (trade, packet) => trade.#send(encodeOpenContract(packet)),
  });
  readonly #chests: WiredChests;
  readonly #send: PacketSender;

  constructor(chests: WiredChests, send: PacketSender) {
    this.#chests = chests;
    this.#send = send;
  }

  readonly offer = (furnitureIds: readonly number[]): void =>
    this.#send(encodeChangeWiredOffer({ isWithdrawal: false, furnitureIds }));

  readonly withdraw = (furnitureId: number): void =>
    this.#send(encodeChangeWiredOffer({ isWithdrawal: true, furnitureIds: [furnitureId] }));

  readonly accept = (): void => this.#send(encodeAcceptWiredTrade({ isFinal: false }));

  readonly confirm = (): void => this.#send(encodeAcceptWiredTrade({ isFinal: true }));

  readonly cancel = (): void => this.#send(encodeCancelWiredTrade());

  readonly saveContract = (contract: WiredContract): void => this.#send(encodeSaveContract({ contract }));

  readonly closeContract = (): void => this.#chests.show({ contract: undefined });
}
