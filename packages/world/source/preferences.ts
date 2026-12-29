export interface Volumes {
  readonly hotel: number;
  readonly furniture: number;
  readonly music: number;
  readonly wired: number;
}

export type SoundChannel = keyof Volumes;

export const ONLINE_NOTICES = ['everyone', 'relationships', 'nobody'] as const;

export type OnlineNotice = (typeof ONLINE_NOTICES)[number];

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

export class Preferences {
  #volumes: Volumes = { hotel: 100, furniture: 100, music: 100, wired: 100 };
  #isIgnoringInvitations = false;
  #onlineNotice: OnlineNotice = 'everyone';
  #isCameraStill = false;
  #chatDisplay: ChatDisplay = { bubbleWidth: 'normal', isLineByLine: false, speed: 'normal', textSize: 0 };
  #allowedBubbleStyles: ReadonlySet<number> = new Set();
  #bubbleStyle: number | undefined;
  readonly #listeners = new Set<() => void>();

  get volumes(): Volumes {
    return this.#volumes;
  }

  get isIgnoringInvitations(): boolean {
    return this.#isIgnoringInvitations;
  }

  get onlineNotice(): OnlineNotice {
    return this.#onlineNotice;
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

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  changeVolumes(volumes: Partial<Volumes>): void {
    this.#volumes = { ...this.#volumes, ...volumes };
    this.#announce();
  }

  ignoreInvitations(isIgnoring: boolean): void {
    this.#isIgnoringInvitations = isIgnoring;
    this.#announce();
  }

  chooseOnlineNotice(onlineNotice: OnlineNotice): void {
    this.#onlineNotice = onlineNotice;
    this.#announce();
  }

  keepCameraStill(isStill: boolean): void {
    this.#isCameraStill = isStill;
    this.#announce();
  }

  changeChatDisplay(change: Partial<ChatDisplay>): void {
    this.#chatDisplay = { ...this.#chatDisplay, ...change };
    this.#announce();
  }

  allowBubbleStyles(styleIds: Iterable<number>): void {
    this.#allowedBubbleStyles = new Set(styleIds);
    this.#announce();
  }

  chooseBubbleStyle(bubbleStyle: number): void {
    this.#bubbleStyle = bubbleStyle;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
