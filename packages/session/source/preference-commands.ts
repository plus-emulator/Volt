import {
  encodeChangeVolumes,
  encodeChooseOnlineNotice,
  encodeIgnoreInvitations,
  encodeRequestPreferences,
} from '@volt/protocol';
import { ONLINE_NOTICES, type OnlineNotice, type Preferences } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class PreferenceCommands {
  readonly preferences: Preferences;
  readonly #send: PacketSender;

  constructor(preferences: Preferences, send: PacketSender) {
    this.preferences = preferences;
    this.#send = send;
  }

  request(): void {
    this.#send(encodeRequestPreferences());
  }

  readonly saveVolumes = (): void => {
    this.#send(encodeChangeVolumes(this.preferences.volumes));
  };

  readonly chooseOnlineNotice = (onlineNotice: OnlineNotice): void => {
    this.preferences.chooseOnlineNotice(onlineNotice);
    this.#send(encodeChooseOnlineNotice({ choice: ONLINE_NOTICES.indexOf(onlineNotice) }));
  };

  readonly ignoreInvitations = (isIgnoring: boolean): void => {
    this.preferences.ignoreInvitations(isIgnoring);
    this.#send(encodeIgnoreInvitations({ isIgnoring }));
  };
}
