import { Subscribable } from './subscribable.ts';

export interface Volumes {
  readonly hotel: number;
  readonly furniture: number;
  readonly music: number;
  readonly wired: number;
}

export type SoundChannel = keyof Volumes;

export const ONLINE_NOTICES = ['everyone', 'relationships', 'nobody'] as const;

export type OnlineNotice = (typeof ONLINE_NOTICES)[number];

export const KEYBOARD_LAYOUTS = ['qwerty', 'azerty', 'qwertz'] as const;

export type KeyboardLayout = (typeof KEYBOARD_LAYOUTS)[number];

export const BUBBLE_WIDTHS = ['wide', 'normal', 'thin'] as const;

export type BubbleWidth = (typeof BUBBLE_WIDTHS)[number];

export const CHAT_SPEEDS = ['fast', 'normal', 'slow'] as const;

export type ChatSpeed = (typeof CHAT_SPEEDS)[number];

export interface ChatDisplay {
  readonly bubbleWidth: BubbleWidth;
  readonly isLineByLine: boolean;
  readonly speed: ChatSpeed;
  readonly textSize: number;
}

export interface WiredPreferences {
  readonly hasWiredMenu: boolean;
  readonly hasWiredInspector: boolean;
  readonly isWiredPlayTest: boolean;
  readonly reservedNumber: number;
  readonly isWiredWhisperDisabled: boolean;
  readonly hasEveryWiredNotice: boolean;
  readonly wiredStyle: string;
}

const FRIEND_BAR_FLAG = 1;
const ROOM_TOOLS_FLAG = 2;
const SILENT_SCREENS_FLAG = 4;

export class Preferences extends Subscribable {
  #interfaceFlags = FRIEND_BAR_FLAG;
  #volumes: Volumes = { hotel: 100, furniture: 100, music: 100, wired: 100 };
  #isIgnoringInvitations = false;
  #onlineNotice: OnlineNotice = 'everyone';
  #keyboardLayout: KeyboardLayout = 'qwerty';
  #isCameraStill = false;
  #chatDisplay: ChatDisplay = { bubbleWidth: 'normal', isLineByLine: false, speed: 'normal', textSize: 0 };
  #allowedBubbleStyles: ReadonlySet<number> = new Set();
  #bubbleStyle: number | undefined;
  #wired: WiredPreferences = {
    hasWiredMenu: false,
    hasWiredInspector: true,
    isWiredPlayTest: false,
    reservedNumber: 0,
    isWiredWhisperDisabled: false,
    hasEveryWiredNotice: false,
    wiredStyle: '',
  };

  get volumes(): Volumes {
    return this.#volumes;
  }

  get isIgnoringInvitations(): boolean {
    return this.#isIgnoringInvitations;
  }

  get onlineNotice(): OnlineNotice {
    return this.#onlineNotice;
  }

  get keyboardLayout(): KeyboardLayout {
    return this.#keyboardLayout;
  }

  get isCameraStill(): boolean {
    return this.#isCameraStill;
  }

  get chatDisplay(): ChatDisplay {
    return this.#chatDisplay;
  }

  get allowedBubbleStyles(): ReadonlySet<number> {
    return this.#allowedBubbleStyles;
  }

  get bubbleStyle(): number | undefined {
    return this.#bubbleStyle;
  }

  get interfaceFlags(): number {
    return this.#interfaceFlags;
  }

  get hasFriendBar(): boolean {
    return (this.#interfaceFlags & FRIEND_BAR_FLAG) !== 0;
  }

  get hasRoomTools(): boolean {
    return (this.#interfaceFlags & ROOM_TOOLS_FLAG) !== 0;
  }

  get isWarningAboutScreens(): boolean {
    return (this.#interfaceFlags & SILENT_SCREENS_FLAG) === 0;
  }

  get wired(): WiredPreferences {
    return this.#wired;
  }

  changeVolumes(volumes: Partial<Volumes>): void {
    this.#volumes = { ...this.#volumes, ...volumes };
    this.announce();
  }

  ignoreInvitations(isIgnoring: boolean): void {
    this.#isIgnoringInvitations = isIgnoring;
    this.announce();
  }

  chooseOnlineNotice(onlineNotice: OnlineNotice): void {
    this.#onlineNotice = onlineNotice;
    this.announce();
  }

  chooseKeyboardLayout(keyboardLayout: KeyboardLayout): void {
    this.#keyboardLayout = keyboardLayout;
    this.announce();
  }

  keepCameraStill(isStill: boolean): void {
    this.#isCameraStill = isStill;
    this.announce();
  }

  changeChatDisplay(change: Partial<ChatDisplay>): void {
    this.#chatDisplay = { ...this.#chatDisplay, ...change };
    this.announce();
  }

  allowBubbleStyles(styleIds: Iterable<number>): void {
    this.#allowedBubbleStyles = new Set(styleIds);
    this.announce();
  }

  chooseBubbleStyle(bubbleStyle: number): void {
    this.#bubbleStyle = bubbleStyle;
    this.announce();
  }

  changeInterfaceFlags(flags: number): void {
    this.#interfaceFlags = flags;
    this.announce();
  }

  warnAboutScreens(isWarning: boolean): void {
    this.#raiseFlag(SILENT_SCREENS_FLAG, !isWarning);
  }

  showFriendBar(isShown: boolean): void {
    this.#raiseFlag(FRIEND_BAR_FLAG, isShown);
  }

  showRoomTools(isShown: boolean): void {
    this.#raiseFlag(ROOM_TOOLS_FLAG, isShown);
  }

  changeWired(wired: WiredPreferences): void {
    this.#wired = wired;
    this.announce();
  }

  #raiseFlag(flag: number, isRaised: boolean): void {
    const otherFlags = this.#interfaceFlags & ~flag;
    this.changeInterfaceFlags(isRaised ? otherFlags | flag : otherFlags);
  }
}
