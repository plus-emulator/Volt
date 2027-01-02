import {
  encodeChangeChatDisplay,
  encodeChangeInterfaceFlags,
  encodeChangeVolumes,
  encodeChangeWiredPreferences,
  encodeChooseBubbleStyle,
  encodeChooseKeyboardLayout,
  encodeChooseOnlineNotice,
  encodeIgnoreInvitations,
  encodeKeepCameraStill,
} from '@volt/protocol/panel-packets.ts';
import {
  type Announcements,
  BUBBLE_WIDTHS,
  CHAT_SPEEDS,
  type ChatDisplay,
  KEYBOARD_LAYOUTS,
  type KeyboardLayout,
  ONLINE_NOTICES,
  type OnlineNotice,
  type Preferences,
  type Volumes,
  type WiredPreferences,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const SAME_BUBBLE_STYLE = -1;

interface PreferencesSurroundings {
  readonly announcements: Announcements;
  readonly preferences: Preferences;
}

export class PreferenceCommands {
  readonly #announcements: Announcements;
  readonly #preferences: Preferences;
  readonly #send: PacketSender;

  constructor({ announcements, preferences }: PreferencesSurroundings, send: PacketSender) {
    this.#announcements = announcements;
    this.#preferences = preferences;
    this.#send = send;
  }

  readonly changeVolumes = (volumes: Partial<Volumes>): void => this.#preferences.changeVolumes(volumes);

  readonly saveVolumes = (): void => {
    this.#send(encodeChangeVolumes(this.#preferences.volumes));
  };

  readonly chooseOnlineNotice = (onlineNotice: OnlineNotice): void => {
    this.#preferences.chooseOnlineNotice(onlineNotice);
    this.#send(encodeChooseOnlineNotice({ choice: ONLINE_NOTICES.indexOf(onlineNotice) }));
  };

  readonly chooseKeyboardLayout = (keyboardLayout: KeyboardLayout): void => {
    this.#preferences.chooseKeyboardLayout(keyboardLayout);
    this.#send(encodeChooseKeyboardLayout({ layout: KEYBOARD_LAYOUTS.indexOf(keyboardLayout) }));
  };

  readonly changeChatDisplay = (change: Partial<Omit<ChatDisplay, 'textSize'>>): void => {
    this.#preferences.changeChatDisplay(change);
    const { bubbleWidth, isLineByLine, speed } = this.#preferences.chatDisplay;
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
    this.#preferences.changeChatDisplay({ textSize });
    this.#send(encodeChooseBubbleStyle({ styleId: SAME_BUBBLE_STYLE, textSize }));
  };

  readonly chooseBubbleStyle = (styleId: number): void => {
    this.#preferences.chooseBubbleStyle(styleId);
    this.#send(encodeChooseBubbleStyle({ styleId, textSize: this.#preferences.chatDisplay.textSize }));
  };

  readonly keepCameraStill = (isStill: boolean): void => {
    this.#preferences.keepCameraStill(isStill);
    this.#send(encodeKeepCameraStill({ isStill }));
  };

  readonly changeWired = (change: Partial<WiredPreferences>): void => {
    const { wired } = this.#preferences;
    const changed = { ...wired, ...change };
    this.#preferences.changeWired(changed);
    this.#send(encodeChangeWiredPreferences(changed));
    if (changed.isWiredPlayTest === wired.isWiredPlayTest) return;
    this.#announcements.add({ kind: 'wired', news: changed.isWiredPlayTest ? 'playTestStarted' : 'playTestEnded' });
  };

  readonly warnAboutScreens = (isWarning: boolean): void => {
    this.#preferences.warnAboutScreens(isWarning);
    this.#saveInterfaceFlags();
  };

  readonly showFriendBar = (isShown: boolean): void => {
    this.#preferences.showFriendBar(isShown);
    this.#saveInterfaceFlags();
  };

  readonly showRoomTools = (isShown: boolean): void => {
    this.#preferences.showRoomTools(isShown);
    this.#saveInterfaceFlags();
  };

  readonly ignoreInvitations = (isIgnoring: boolean): void => {
    this.#preferences.ignoreInvitations(isIgnoring);
    this.#send(encodeIgnoreInvitations({ isIgnoring }));
  };

  #saveInterfaceFlags(): void {
    this.#send(encodeChangeInterfaceFlags({ flags: this.#preferences.interfaceFlags }));
  }
}
