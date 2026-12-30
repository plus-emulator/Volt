import { encodeCheckProductClaim, encodeClaimProduct } from '@volt/protocol/panel-packets.ts';
import { DRAGON_COLORS, type DragonAdoption, type DragonColor } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export const DRAGON_CLAIM = 'cursed_dragon_adoption';

export class DragonAdoptionCommands {
  readonly #adoption: DragonAdoption;
  readonly #send: PacketSender;

  constructor(adoption: DragonAdoption, send: PacketSender) {
    this.#adoption = adoption;
    this.#send = send;
  }

  readonly check = (): void => {
    this.#adoption.change('checking');
    this.#send(encodeCheckProductClaim({ claimName: DRAGON_CLAIM }));
  };

  readonly adopt = (color: DragonColor): void => {
    this.#adoption.change('asking');
    this.#send(encodeClaimProduct({ claimName: DRAGON_CLAIM, choice: DRAGON_COLORS.indexOf(color) }));
  };
}
