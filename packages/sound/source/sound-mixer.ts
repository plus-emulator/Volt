import type { SoundChannel, Volumes } from '@volt/world';

const LOUDEST_VOLUME = 100;
const GESTURES = ['pointerup', 'keydown'] as const;
const NOTICEABLE_MILLISECONDS = 500;

interface SoundStart {
  readonly channel: SoundChannel;
  readonly fader?: GainNode | undefined;
  readonly startsAt?: number;
  readonly offset?: number;
}

export class SoundMixer {
  readonly #context: AudioContext;
  readonly #channels: Readonly<Record<SoundChannel, GainNode>>;
  readonly #playing = new Set<AudioBufferSourceNode>();
  readonly #onReturn: () => void;
  #isNeeded = false;
  #interruptedAt: number | undefined;

  constructor(context: AudioContext, onReturn: () => void) {
    this.#context = context;
    this.#onReturn = onReturn;
    this.#channels = {
      hotel: this.#addChannel(),
      furniture: this.#addChannel(),
      music: this.#addChannel(),
      wired: this.#addChannel(),
    };
    context.addEventListener('statechange', () => this.#followState());
    document.addEventListener('visibilitychange', this.#recover);
    for (const gesture of GESTURES) addEventListener(gesture, this.#recover, { capture: true });
  }

  get now(): number {
    return this.#context.currentTime;
  }

  get isInterrupted(): boolean {
    return this.#interruptedAt !== undefined && performance.now() - this.#interruptedAt > NOTICEABLE_MILLISECONDS;
  }

  readonly decode = (file: ArrayBuffer): Promise<AudioBuffer> => this.#context.decodeAudioData(file);

  changeVolumes(volumes: Volumes): void {
    this.#channels.hotel.gain.value = volumes.hotel / LOUDEST_VOLUME;
    this.#channels.furniture.gain.value = volumes.furniture / LOUDEST_VOLUME;
    this.#channels.music.gain.value = volumes.music / LOUDEST_VOLUME;
    this.#channels.wired.gain.value = volumes.wired / LOUDEST_VOLUME;
  }

  async wake(): Promise<void> {
    this.#isNeeded = true;
    try {
      await this.#context.resume();
    } catch {
      this.#interruptedAt ??= performance.now();
    }
  }

  createFader(channel: SoundChannel): GainNode {
    const fader = new GainNode(this.#context);
    fader.connect(this.#channels[channel]);
    return fader;
  }

  start(buffer: AudioBuffer, { channel, fader, offset = 0, startsAt = 0 }: SoundStart): AudioBufferSourceNode {
    const source = new AudioBufferSourceNode(this.#context, { buffer });
    source.connect(fader ?? this.#channels[channel]);
    source.addEventListener('ended', () => this.#finish(source));
    this.#playing.add(source);
    source.start(startsAt, offset);
    void this.wake();
    return source;
  }

  readonly #recover = (): void => {
    if (this.#isNeeded && this.#context.state !== 'running') void this.wake();
  };

  #followState(): void {
    if (this.#context.state !== 'running') {
      if (this.#isNeeded) this.#interruptedAt ??= performance.now();
      this.#recover();
    } else if (this.#interruptedAt !== undefined) {
      this.#interruptedAt = undefined;
      this.#onReturn();
    }
  }

  #finish(source: AudioBufferSourceNode): void {
    source.disconnect();
    this.#playing.delete(source);
    if (this.#playing.size > 0) return;
    this.#isNeeded = false;
    void this.#context.suspend();
  }

  #addChannel(): GainNode {
    const channel = new GainNode(this.#context);
    channel.connect(this.#context.destination);
    return channel;
  }
}
