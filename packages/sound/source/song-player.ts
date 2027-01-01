import type { Playback, Song } from '@volt/world';
import { BEAT_SECONDS, type Clip, readArrangement } from './read-arrangement.ts';
import type { SoundMixer } from './sound-mixer.ts';

export interface SongPreview extends Pick<Playback, 'songId' | 'startedAt'> {
  readonly endsAt: number;
}

type Samples = ReadonlyMap<number, AudioBuffer>;

interface PreparedSong {
  readonly song: Song;
  readonly clips: readonly Clip[];
  readonly samples: Promise<Samples>;
}

interface PlayingSong extends PreparedSong {
  readonly playback: Playback | SongPreview;
}

interface SongEntry {
  readonly beginsAt: number;
  readonly elapsedSeconds: number;
  readonly fader: GainNode | undefined;
}

const MILLISECONDS_PER_SECOND = 1000;
const LEAD_SECONDS = 0.05;
const FADE_IN_SECONDS = 0.5;
const FADE_OUT_SECONDS = 2;

const fitToBeats = (sample: AudioBuffer): AudioBuffer => {
  const { length, numberOfChannels, sampleRate } = sample;
  const framesPerBeat = BEAT_SECONDS * sampleRate;
  const beats = Math.max(1, Math.round(length / framesPerBeat));
  const fitted = new AudioBuffer({ length: beats * framesPerBeat, numberOfChannels, sampleRate });
  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    fitted.copyToChannel(sample.getChannelData(channel), channel);
  }
  return fitted;
};

export class SongPlayer {
  readonly #mixer: SoundMixer;
  readonly #loadSample: (sampleId: number) => Promise<AudioBuffer | undefined>;
  #prepared: PreparedSong | undefined;
  #playing: PlayingSong | undefined;
  #sources: readonly AudioBufferSourceNode[] = [];

  constructor(mixer: SoundMixer, loadSample: (sampleId: number) => Promise<AudioBuffer | undefined>) {
    this.#mixer = mixer;
    this.#loadSample = loadSample;
  }

  prepare(song: Song): PreparedSong {
    if (this.#prepared?.song.id === song.id) return this.#prepared;
    const clips = readArrangement(song.arrangement);
    this.#prepared = { song, clips, samples: this.#loadSamples(clips) };
    return this.#prepared;
  }

  async play(song: Song, playback: Playback | SongPreview): Promise<void> {
    await this.#enter({ ...this.prepare(song), playback });
  }

  resume(): void {
    if (this.#playing) void this.#enter({ ...this.#playing });
  }

  stop(): void {
    this.#playing = undefined;
    this.#silence(0);
  }

  clear(): void {
    this.stop();
    this.#prepared = undefined;
  }

  async #enter(playing: PlayingSong): Promise<void> {
    this.#playing = playing;
    const { clips, playback } = playing;
    const samples = await playing.samples;
    await this.#mixer.wake();
    if (this.#playing !== playing) return;
    const beginsAt = this.#mixer.now + LEAD_SECONDS;
    this.#silence(beginsAt);
    const elapsedSeconds = (performance.now() - playback.startedAt) / MILLISECONDS_PER_SECOND;
    const fader = 'endsAt' in playback ? this.#fade(beginsAt, playback) : undefined;
    this.#sources = this.#schedule(clips, samples, { beginsAt, elapsedSeconds, fader });
  }

  #fade(beginsAt: number, { endsAt }: SongPreview): GainNode {
    const fader = this.#mixer.createFader('music');
    const silentAt = beginsAt + (endsAt - performance.now()) / MILLISECONDS_PER_SECOND;
    fader.gain
      .setValueAtTime(0, beginsAt)
      .linearRampToValueAtTime(1, beginsAt + FADE_IN_SECONDS)
      .setValueAtTime(1, Math.max(beginsAt, silentAt - FADE_OUT_SECONDS))
      .linearRampToValueAtTime(0, silentAt);
    return fader;
  }

  #silence(silentAt: number): void {
    for (const source of this.#sources) source.stop(silentAt);
    this.#sources = [];
  }

  #schedule(
    clips: readonly Clip[],
    samples: Samples,
    { beginsAt, elapsedSeconds, fader }: SongEntry,
  ): readonly AudioBufferSourceNode[] {
    const songStart = beginsAt - elapsedSeconds;
    return clips.flatMap(({ endsAt, sampleId, startsAt }) => {
      const sample = samples.get(sampleId);
      if (!sample || endsAt <= elapsedSeconds) return [];
      const missedSeconds = Math.max(0, elapsedSeconds - startsAt);
      const source = this.#mixer.start(sample, {
        channel: 'music',
        fader,
        startsAt: songStart + startsAt + missedSeconds,
        offset: missedSeconds % sample.duration,
      });
      source.loop = true;
      source.stop(songStart + endsAt);
      return [source];
    });
  }

  async #loadSamples(clips: readonly Clip[]): Promise<Samples> {
    const sampleIds = new Set(clips.map(({ sampleId }) => sampleId));
    const samples = await Promise.all(
      [...sampleIds].map(async (sampleId) => {
        const sample = await this.#loadSample(sampleId);
        return sample && ([sampleId, fitToBeats(sample)] as const);
      }),
    );
    return new Map(samples.filter((sample) => sample !== undefined));
  }
}
