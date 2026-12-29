import {
  encodeChangeChatDisplay,
  encodeChangeInterfaceFlags,
  encodeChangeVolumes,
  encodeChangeWiredPreferences,
  encodeChooseBubbleStyle,
  encodeChooseOnlineNotice,
  encodeIgnoreInvitations,
  encodeKeepCameraStill,
  encodeRequestPreferences,
} from '@volt/protocol';
import {
  BUBBLE_WIDTHS,
  CHAT_SPEEDS,
  type ChatDisplay,
  ONLINE_NOTICES,
  type OnlineNotice,
  type Preferences,
  type WiredPreferences,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const SAME_BUBBLE_STYLE = -1;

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

  readonly changeChatDisplay = (change: Partial<Omit<ChatDisplay, 'textSize'>>): void => {
    this.preferences.changeChatDisplay(change);
    const { bubbleWidth, isLineByLine, speed } = this.preferences.chatDisplay;
    this.#send(
      encodeChangeChatDisplay({
        hasOldChat: false,
        mode: isLineByLine ? 1 : 0,
        bubbleWidth: BUBBLE_WIDTHS.indexOf(bubbleWidth),
        speed: CHAT_SPEEDS.indexOf(speed),
      }),
    );
  };

  readonly chooseTextSize = (textSize: number): void => {
    this.preferences.changeChatDisplay({ textSize });
    this.#send(encodeChooseBubbleStyle({ styleId: SAME_BUBBLE_STYLE, textSize }));
  };

  readonly chooseBubbleStyle = (styleId: number): void => {
    this.preferences.chooseBubbleStyle(styleId);
    this.#send(encodeChooseBubbleStyle({ styleId, textSize: this.preferences.chatDisplay.textSize }));
  };

  readonly keepCameraStill = (isStill: boolean): void => {
    this.preferences.keepCameraStill(isStill);
    this.#send(encodeKeepCameraStill({ isStill }));
  };

  readonly switchPlayTest = (isWiredPlayTest: boolean): void => {
    this.#changeWired({ isWiredPlayTest });
  };

  readonly hideWhispersFromWired = (isWiredWhisperDisabled: boolean): void => {
    this.#changeWired({ isWiredWhisperDisabled });
  };

  readonly warnAboutScreens = (isWarning: boolean): void => {
    this.preferences.warnAboutScreens(isWarning);
    this.#saveInterfaceFlags();
  };

  readonly showRoomTools = (isShown: boolean): void => {
    this.preferences.showRoomTools(isShown);
    this.#saveInterfaceFlags();
  };

  readonly ignoreInvitations = (isIgnoring: boolean): void => {
    this.preferences.ignoreInvitations(isIgnoring);
    this.#send(encodeIgnoreInvitations({ isIgnoring }));
  };

  #saveInterfaceFlags(): void {
    this.#send(encodeChangeInterfaceFlags({ flags: this.preferences.interfaceFlags }));
  }

  #changeWired(change: Partial<WiredPreferences>): void {
    this.preferences.changeWired({ ...this.preferences.wired, ...change });
    this.#send(encodeChangeWiredPreferences(this.preferences.wired));
  }
}
