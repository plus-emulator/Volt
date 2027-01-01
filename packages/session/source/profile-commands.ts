import { encodeOpenProfile, encodeRequestRelationships } from '@volt/protocol';
import type { Profile } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class ProfileCommands {
  readonly #profile: Profile;
  readonly #send: PacketSender;

  constructor(profile: Profile, send: PacketSender) {
    this.#profile = profile;
    this.#send = send;
  }

  readonly open = (accountId: number): void => {
    this.#send(encodeOpenProfile({ accountId, canOpen: true }));
  };

  readonly close = (): void => this.#profile.close();

  readonly requestRelationships = (accountId: number): void => {
    this.#send(encodeRequestRelationships({ accountId }));
  };
}
