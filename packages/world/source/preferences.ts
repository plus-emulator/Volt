export interface Volumes {
  readonly hotel: number;
  readonly furniture: number;
  readonly music: number;
  readonly wired: number;
}

export type SoundChannel = keyof Volumes;

export const ONLINE_NOTICES = ['everyone', 'relationships', 'nobody'] as const;

export type OnlineNotice = (typeof ONLINE_NOTICES)[number];

export class Preferences {
  #volumes: Volumes = { hotel: 100, furniture: 100, music: 100, wired: 100 };
  #isIgnoringInvitations = false;
  #onlineNotice: OnlineNotice = 'everyone';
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

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
