import type { SoundChannel, Volumes } from '@volt/world';

const LOUDEST_VOLUME = 100;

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

  constructor(context: AudioContext) {
    this.#context = context;
    this.#channels = {
      hotel: this.#addChannel(),
      furniture: this.#addChannel(),
      music: this.#addChannel(),
      wired: this.#addChannel(),
    };
  }

  get now(): number {
    return this.#context.currentTime;
  }

  readonly decode = (file: ArrayBuffer): Promise<AudioBuffer> => this.#context.decodeAudioData(file);

  changeVolumes(volumes: Volumes): void {
    this.#channels.hotel.gain.value = volumes.hotel / LOUDEST_VOLUME;
    this.#channels.furniture.gain.value = volumes.furniture / LOUDEST_VOLUME;
    this.#channels.music.gain.value = volumes.music / LOUDEST_VOLUME;
    this.#channels.wired.gain.value = volumes.wired / LOUDEST_VOLUME;
  }

  wake(): Promise<void> {
    return this.#context.resume();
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

  #finish(source: AudioBufferSourceNode): void {
    source.disconnect();
    this.#playing.delete(source);
    if (this.#playing.size === 0) void this.#context.suspend();
  }

  #addChannel(): GainNode {
    const channel = new GainNode(this.#context);
    channel.connect(this.#context.destination);
    return channel;
  }
}
